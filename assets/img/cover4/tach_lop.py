"""Tach lop cho cover Option 4. Chay trong assets/img/cover4:
    python tach_lop.py ngang     (anh ngang, may tinh)
    python tach_lop.py doc       (anh doc, dien thoai)
Cot tach bang BiRefNet (rembg) trong khung quanh tung cot, giu dung pixel anh goc.
Toa do do tren anh goc ChatGPT (ngang 1672x941, doc 1024x1536); dung ban upscale 2x neu co.
Ra: lop/<ten>[-doc].png (RGBA cung canvas). Canh cua lay tu cua-can (xem xuat_web.py)."""
import os, sys
import cv2, numpy as np
from PIL import Image
from rembg import new_session, remove

Image.MAX_IMAGE_PIXELS = None
CFG = {
    'ngang': dict(
        src=['upscale/hanh-lang-gigapixel-standard v2-2x.png', 'hanh-lang.png'],
        bg=['upscale/nen-khong-cot-gigapixel-standard v2-2x.png', 'nen-khong-cot.png'],
        w0=1672, suf='',
        # cot ben trai (x0, x1, ytop, ybot), tu gan den xa; ben phai lay doi xung
        cols=[(0, 195, 15, 835), (200, 345, 165, 768), (335, 440, 262, 735), (425, 505, 335, 713),
              (490, 552, 380, 698), (538, 590, 418, 690), (573, 613, 448, 682), (600, 637, 465, 675), (622, 655, 482, 668)],
        groups={'cot-1': [0], 'cot-2': [1], 'cot-3': [2], 'cot-xa': [3, 4, 5, 6, 7, 8]},
        door=(740, 934, 421, 667)),
    'doc': dict(
        src=['upscale/hanh-lang-doc-gigapixel-standard v2-2x.png', 'hanh-lang-doc.png'],
        bg=['upscale/nen-khong-cot-doc-gigapixel-standard v2-2x.png', 'nen-khong-cot-doc.png'],
        w0=1024, suf='-doc',
        cols=[(0, 135, 45, 1295), (78, 198, 430, 1075), (175, 260, 545, 1030), (240, 300, 610, 1000), (280, 325, 655, 990)],
        groups={'cot-1': [0], 'cot-2': [1], 'cot-3': [2], 'cot-xa': [3, 4]},
        door=(395, 629, 650, 976), ca_hang=True, lat_phai=True,
        cat=[(76, 150, 232, 1170)]),  # manh phu dieu dinh vao canh dau cot gan nhat
}
cfg = CFG[sys.argv[1] if len(sys.argv) > 1 else 'ngang']
pick = lambda paths: next(p for p in paths if os.path.exists(p))
src, bgp = pick(cfg['src']), pick(cfg['bg'])
img = cv2.imread(src)
H, W = img.shape[:2]
K = W / cfg['w0']
print('nguon', src, W, H, 'K =', K)
bg = cv2.imread(bgp)
if bg.shape[:2] != (H, W):
    bg = cv2.resize(bg, (W, H), interpolation=cv2.INTER_LANCZOS4)

SES = new_session('birefnet-general')
PIL_IMG = Image.fromarray(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))


def side_boxes(idx, mirror):
    out = []
    for i in idx:
        x0, x1, y0, y1 = cfg['cols'][i]
        if mirror: x0, x1 = cfg['w0'] - x1, cfg['w0'] - x0
        out.append([int(round(v * K)) for v in (x0, x1, y0, y1)])
    return out


def box_lim(bx):
    lim = np.zeros((H, W), np.uint8)
    for (p0, p1, q0, q1) in bx:
        lim[q0:q1 + 4, max(p0 - 4, 0):p1 + 4] = 255
    return lim


_side = {}
def side_alpha(mirror):
    if mirror not in _side:
        bx = side_boxes(range(len(cfg['cols'])), mirror)
        a, b = max(min(q[0] for q in bx) - 24, 0), min(max(q[1] for q in bx) + 24, W)
        c, d = max(min(q[2] for q in bx) - 24, 0), min(max(q[3] for q in bx) + 24, H)
        m = np.zeros((H, W), np.uint8)
        m[c:d, a:b] = np.array(remove(PIL_IMG.crop((a, c, b, d)), session=SES, only_mask=True))
        _side[mirror] = m
    return _side[mirror]


def group_mask(idx, mirror):
    """Tach ca nhom cot trong mot khung chung bang BiRefNet (cot xa nho can ngu canh ca hang cot moi tach dac),
    roi chi giu phan nam trong khung tung cot (bo phu dieu, tuong)."""
    bx = side_boxes(idx, mirror)
    x0, x1 = min(b[0] for b in bx), max(b[1] for b in bx)
    y0, y1 = min(b[2] for b in bx), max(b[3] for b in bx)
    pad = max(16, (x1 - x0) // 6)
    a, b = max(x0 - pad, 0), min(x1 + pad, W)
    c, d = max(y0 - pad, 0), min(y1 + pad, H)
    alpha = np.array(remove(PIL_IMG.crop((a, c, b, d)), session=SES, only_mask=True))
    m = np.zeros((H, W), np.uint8)
    m[c:d, a:b] = alpha
    lim = np.zeros((H, W), np.uint8)
    for (p0, p1, q0, q1) in bx:
        lim[q0:q1 + 4, max(p0 - 4, 0):p1 + 4] = 255
    if cfg.get('ca_hang'):
        # anh doc: cot sat mep / bi nang gat lam model luong lu. Lay ket qua tot hon giua
        # 'ca hang cot' va 'tung nhom', roi nang do dac (vung trong khung cot ma model >~ 15% la cot).
        m = cv2.max(m, side_alpha(mirror))
        m = np.clip((m.astype(np.float32) - 38) * 1.9, 0, 255).astype(np.uint8)
    for (p0, p1, q0, q1) in cfg.get('cat', []):
        if mirror: p0, p1 = cfg['w0'] - p1, cfg['w0'] - p0
        m[int(q0 * K):int(q1 * K), int(p0 * K):int(p1 * K)] = 0
    return cv2.bitwise_and(m, lim)


os.makedirs('lop', exist_ok=True)
gm = {}
for name, idx in cfg['groups'].items():
    if cfg.get('lat_phai'):  # anh doc: ben phai bi nang gat, model tach hong -> lat doi xung ben trai sang
        gm[name] = group_mask(idx, False)
    else:
        gm[name] = cv2.max(group_mask(idx, False), group_mask(idx, True))
    print(name, 'xong', flush=True)

# lop gan hon che lop xa: bo phan da thuoc lop gan khoi lop xa
taken = np.zeros((H, W), np.uint8)
for name, idx in cfg['groups'].items():
    m = cv2.bitwise_and(gm[name], cv2.bitwise_not(taken))
    taken = cv2.max(taken, m)
    out = np.dstack([img, m])
    if cfg.get('lat_phai'):
        f = np.ascontiguousarray(out[:, ::-1])
        right = f[:, :, 3] > out[:, :, 3]
        out[right] = f[right]
    cv2.imwrite(f"lop/{name}{cfg['suf']}.png", out)

# nen: anh khong cot, khoet o cua de lo anh sang / phong toa an phia sau
x0, x1, y0, y1 = [int(round(v * K)) for v in cfg['door']]
m = np.full((H, W), 255, np.uint8)
m[y0 + 3:y1 - 2, x0 + 3:x1 - 3] = 0
cv2.imwrite(f"lop/nen{cfg['suf']}.png", np.dstack([bg, m]))
print('xong')
