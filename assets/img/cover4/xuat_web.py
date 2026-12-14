"""Xuat anh web cho cover Option 4 (chay trong assets/img/cover4):  python xuat_web.py
Lop canh (tu lop/), phong toa an, cua cu (cat tu canh) va 2 canh cua net (tu cua-can, chinh mau theo cua cu).
Dung ban upscale neu co. Ghi de file cu."""
import os
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
os.makedirs('web', exist_ok=True)
pick = lambda *p: next(x for x in p if os.path.exists(x))


def save(im, out, w=None, q=84):
    if w and im.width != w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(out, 'WEBP', quality=q, method=6)
    print(out, im.size, os.path.getsize(out) // 1024, 'KB')


# 1. Lop canh ngang (2400 + 1400) va doc (1200)
for n in ['nen', 'cot-xa', 'cot-3', 'cot-2', 'cot-1']:
    im = Image.open(f'lop/{n}.png')
    save(im, f'web/{n}.webp', 2400); save(im, f'web/{n}-sm.webp', 1400)
    save(Image.open(f'lop/{n}-doc.png'), f'web/{n}-doc.webp', 1200)

toa = Image.open(pick('upscale/toa-an-gigapixel-standard v2-2x.png', 'toa-an.png')).convert('RGB')
save(toa, 'web/toa-an.webp', 2400, 80); save(toa, 'web/toa-an-sm.webp', 1400, 80)

# 2. Cua cu cat tu canh (toa do theo anh goc ChatGPT)
DOORS = {'': (pick('upscale/hanh-lang-gigapixel-standard v2-2x.png', 'hanh-lang.png'), 1672, (740, 934, 421, 667)),
         '-doc': (pick('upscale/hanh-lang-doc-gigapixel-standard v2-2x.png', 'hanh-lang-doc.png'), 1024, (395, 629, 650, 976))}
old = {}
for suf, (src, w0, (x0, x1, y0, y1)) in DOORS.items():
    im = Image.open(src).convert('RGB'); k = im.width / w0
    old[suf] = im.crop((round(x0 * k), round(y0 * k), round(x1 * k), round(y1 * k)))
    save(old[suf], f'web/cua-cu{suf}.webp', q=86)

# 3. Cua net: chinh mau (trung binh + do lech tung kenh) theo cua cu ban ngang, cat doi 2 canh
can = np.asarray(Image.open(pick('upscale/cua-can-gigapixel-standard v2-2x.png', 'cua-can.png')).convert('RGB'), np.float32)
ref = np.asarray(old[''].resize((can.shape[1], can.shape[0])), np.float32)
can = (can - can.mean((0, 1))) / (can.std((0, 1)) + 1e-6) * ref.std((0, 1)) + ref.mean((0, 1))
can = Image.fromarray(np.clip(can, 0, 255).astype(np.uint8))
mid = can.width // 2
save(can.crop((0, 0, mid, can.height)), 'web/cua-trai.webp', q=88)
save(can.crop((mid, 0, can.width, can.height)), 'web/cua-phai.webp', q=88)
