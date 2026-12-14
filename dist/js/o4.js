/* NVC Law Firm – Option 4, phần dưới: hiện dần khi cuộn, danh sách lĩnh vực đổi ảnh, đếm số, form demo. */
(() => {
  if (document.documentElement.getAttribute('data-op') !== '4') return;
  const root = document.querySelector('.o4');
  if (!root) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hiện dần khi cuộn tới
  const rv = root.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) rv.forEach((el) => el.classList.add('in'));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    rv.forEach((el) => io.observe(el));
  }

  // Lĩnh vực: rê chuột / focus một dòng thì mở mô tả và đổi ảnh bên phải
  const items = Array.from(root.querySelectorAll('.o4-area'));
  const pics = Array.from(root.querySelectorAll('.o4-area-media img'));
  const pick = (i) => {
    items.forEach((li, k) => li.classList.toggle('is-on', k === i));
    pics.forEach((im, k) => im.classList.toggle('is-on', k === i));
  };
  items.forEach((li, i) => {
    li.addEventListener('mouseenter', () => pick(i));
    li.querySelector('a').addEventListener('focus', () => pick(i));
  });

  // Đếm số khi khối số liệu hiện ra
  const nums = root.querySelectorAll('[data-count]');
  if (!reduce && nums.length && 'IntersectionObserver' in window) {
    const io2 = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      io2.unobserve(e.target);
      const el = e.target, to = +el.dataset.count, t0 = performance.now(), D = 1400;
      (function step(now) {
        const t = Math.min((now - t0) / D, 1);
        el.textContent = String(Math.round(to * (1 - Math.pow(1 - t, 3))));
        if (t < 1) requestAnimationFrame(step);
      })(t0);
    }), { threshold: 0.6 });
    nums.forEach((n) => { n.textContent = '0'; io2.observe(n); });
  }

  // Form demo: kiểm tra 2 ô bắt buộc, không gửi đi
  const form = document.getElementById('o4Form'), ok = document.getElementById('o4Ok');
  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();
    let good = true;
    form.querySelectorAll('[required]').forEach((f) => {
      const bad = !f.value.trim();
      f.classList.toggle('bad', bad);
      f.setAttribute('aria-invalid', String(bad));
      if (bad && good) { f.focus(); good = false; }
    });
    if (good) { ok.hidden = false; form.reset(); }
  });
})();
