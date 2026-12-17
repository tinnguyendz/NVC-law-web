"""Đồng bộ phần dùng chung (bộ biểu tượng SVG, menu, footer) vào cả 7 trang.
Sửa menu/footer ở file này rồi chạy:  python dong-bo.py
Mỗi trang có các cặp dấu: <!--SVG-->…<!--/SVG-->, <!--HDR-->…<!--/HDR-->, <!--FTR-->…<!--/FTR-->
"""
import re, sys
from pathlib import Path
sys.stdout.reconfigure(encoding="utf-8")
R = Path(__file__).parent

PAGES = [
    ("index.html", "Trang chủ"),
    ("tu-van-doanh-nghiep.html", "Tư vấn doanh nghiệp"),
    ("tu-van-ca-nhan.html", "Tư vấn cá nhân"),
    ("tin-tuc.html", "Tin tức"),
    ("gioi-thieu.html", "Giới thiệu"),
    ("tuyen-dung.html", "Tuyển dụng"),
    ("lien-he.html", "Liên hệ"),
]

EMAIL = "info@nvclawfirm.com"
SVG = (R / "_tpl_svg.html").read_text(encoding="utf-8")


def header(cur):
    links = "\n".join(
        f'      <a href="{f}"{" aria-current=\"page\"" if f == cur else ""}>{t}</a>' for f, t in PAGES
    )
    return f"""<header class="hdr">
  <div class="wrap hdr-bar">
    <a class="brand" href="index.html" aria-label="NVC Law Firm – về trang chủ">
      <picture><source srcset="assets/img/logo-nvc.webp" type="image/webp"><img src="assets/img/logo-nvc.png" width="40" height="40" alt=""></picture>
      <span><strong>NVC Law Firm</strong><small>Công ty Luật Quốc tế</small></span>
    </a>
    <nav class="nav" id="nav" aria-label="Chính">
{links}
    </nav>
    <a class="btn btn-gold hdr-cta" href="lien-he.html">Đặt lịch tư vấn</a>
    <button class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="nav" aria-label="Mở menu"><span></span><span></span></button>
  </div>
</header>"""


def footer():
    links = "".join(f'<a href="{f}">{t}</a>' for f, t in PAGES)
    return f"""<footer class="ftr" id="chan-trang">
  <div class="meander" aria-hidden="true"></div>
  <div class="wrap ftr-grid">
    <div>
      <a class="brand" href="index.html"><img src="assets/img/logo-nvc.png" width="40" height="40" alt=""><span><strong>NVC Law Firm</strong><small>Công ty Luật Quốc tế</small></span></a>
      <p class="ftr-slogan">Kỳ vọng của bạn là mục tiêu của chúng tôi</p>
    </div>
    <div>
      <h3>Trụ sở chính</h3>
      <p>Số 1 Điềm Phùng Thị, Phường Vỹ Dạ, Thành phố Huế</p>
      <p><a href="tel:+84943957779">0943 957 779</a> · <a href="tel:+842343667779">0234 3 667 779</a><br><a href="mailto:{EMAIL}">{EMAIL}</a></p>
    </div>
    <div>
      <h3>Văn phòng Nhật Bản</h3>
      <p>Aichi: Nagoya, Kita-ku, Ochiai-cho 200<br>Tokyo: Shibuya, Hatagaya 1-29-9<br>Yamanashi: Minami-Alps, Mujina 1569-1<br><a href="tel:+818048507779">(+81) 80 4850 7779</a></p>
    </div>
    <div>
      <h3>Giờ làm việc</h3>
      <p>Thứ Hai – Thứ Sáu: 08:00 – 17:30<br>Thứ Bảy: 08:00 – 12:00</p>
    </div>
  </div>
  <nav class="wrap ftr-links" aria-label="Chân trang">{links}</nav>
  <div class="wrap ftr-bottom"><p>© 2026 Công ty Luật TNHH MTV Quốc tế NVC. Giấy đăng ký hoạt động số 46 - 2002 - 02 - 0004/TP/ĐKHĐ do Sở Tư pháp Thành phố Huế cấp. Thông tin trên website chỉ mang tính tham khảo, không thay thế ý kiến tư vấn pháp lý cụ thể.</p></div>
</footer>"""


def contact():
    return f"""<ul class="o4-contact">
          <li><span><svg class="ic"><use href="#i-phone"/></svg></span><div><small>Gọi cho chúng tôi</small><a href="tel:+84943957779">0943 957 779</a> · <a href="tel:+842343667779">0234 3 667 779</a></div></li>
          <li><span><svg class="ic"><use href="#i-mail"/></svg></span><div><small>Email</small><a href="mailto:{EMAIL}">{EMAIL}</a></div></li>
          <li><span><svg class="ic"><use href="#i-pin"/></svg></span><div><small>Trụ sở chính</small>Số 1 Điềm Phùng Thị, Phường Vỹ Dạ, Thành phố Huế</div></li>
          <li><span><svg class="ic"><use href="#i-clock"/></svg></span><div><small>Giờ làm việc</small>T2 – T6: 08:00 – 17:30 · T7: 08:00 – 12:00</div></li>
        </ul>"""


def form():
    return """<form class="o4-form rv" id="o4Form" novalidate>
        <div class="row2">
          <label><span>Họ và tên</span><input name="name" autocomplete="name" required></label>
          <label><span>Điện thoại hoặc email</span><input name="contact" autocomplete="email" required></label>
        </div>
        <div class="row2">
          <label><span>Lĩnh vực</span><select name="area"><option>Tư vấn luật đầu tư</option><option>Tư vấn doanh nghiệp</option><option>Tư vấn luật đất đai</option><option>Tư vấn thuế – kế toán</option><option>Giới thiệu nguồn nhân lực</option><option>Giấy phép lao động, thẻ tạm trú</option><option>Chương trình định cư</option></select></label>
          <label><span>Khu vực</span><select name="region"><option>Huế</option><option>TP.HCM</option><option>Hà Nội</option><option>Đà Nẵng</option><option>Cần Thơ</option><option>Nhật Bản</option><option>Khác</option></select></label>
        </div>
        <label><span>Nội dung</span><textarea name="msg" rows="4"></textarea></label>
        <button class="btn btn-gold btn-block" type="submit">Gửi yêu cầu tư vấn <svg class="ic"><use href="#i-arrow"/></svg></button>
        <p class="form-note">Bản demo, form chưa gửi đi</p>
        <p class="form-ok" role="status" hidden>Đã ghi nhận yêu cầu (bản demo, chưa gửi)</p>
      </form>"""


def sub(text, tag, body):
    pat = re.compile(rf"<!--{tag}-->.*?<!--/{tag}-->", re.S)
    if not pat.search(text):
        return text, False
    return pat.sub(lambda m: f"<!--{tag}-->\n{body}\n<!--/{tag}-->", text), True


for f, _ in PAGES:
    p = R / f
    if not p.exists():
        print("chưa có:", f)
        continue
    t = p.read_text(encoding="utf-8")
    ok = []
    for tag, body in (("SVG", SVG), ("HDR", header(f)), ("FTR", footer()), ("CONTACT", contact()), ("FORM", form())):
        t, done = sub(t, tag, body)
        ok.append(tag if done else "-")
    p.write_text(t, encoding="utf-8")
    print(f, "→", ", ".join(ok))
