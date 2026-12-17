"""Copy các trang *.html, css, js, vendor và các file assets được tham chiếu sang dist/ (giữ _headers)."""
import re, shutil, sys
sys.stdout.reconfigure(encoding="utf-8")
from pathlib import Path
R = Path(__file__).parent; D = R / "dist"
for f in R.glob("*.html"): shutil.copy2(f, D/f.name)
for d in ["css", "js", "vendor"]:
    shutil.copytree(R/d, D/d, dirs_exist_ok=True)
txt = "".join(p.read_text(encoding="utf-8", errors="ignore") for p in [*R.glob("*.html"), *(R/"css").glob("*.css"), *(R/"js").glob("*.js")])
n = 0
for m in set(re.findall(r"assets/[\w\-./]+\.\w+", txt)):
    s = R/m
    if s.is_file():
        (D/m).parent.mkdir(parents=True, exist_ok=True); shutil.copy2(s, D/m); n += 1
print("Đã đóng gói:", n, "file assets")
