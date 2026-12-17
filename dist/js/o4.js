/* NVC Law Firm – phần nội dung dưới cover (mọi trang): hiện dần khi cuộn, danh sách lĩnh vực đổi ảnh, đếm số, form demo. */
(() => {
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

  // Bộ lọc (tin tức, vị trí tuyển dụng): nút [data-filter] ẩn/hiện các phần tử [data-cat] cùng section
  root.querySelectorAll('[data-filter]').forEach((btn) => btn.addEventListener('click', () => {
    const sec = btn.closest('section'), val = btn.dataset.filter;
    sec.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    sec.querySelectorAll('[data-cat]').forEach((el) => { el.hidden = !(val === 'all' || el.dataset.cat === val); });
  }));

  // Nút "Ứng tuyển vị trí này": chọn sẵn vị trí trong form
  const jobSel = document.getElementById('jobSel');
  root.querySelectorAll('[data-job]').forEach((a) => a.addEventListener('click', () => { if (jobSel) jobSel.value = a.dataset.job; }));

  // Form demo: kiểm tra các ô bắt buộc, không gửi đi
  root.querySelectorAll('form.o4-form').forEach((form) => {
    const ok = form.querySelector('.form-ok');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let good = true;
      form.querySelectorAll('[required]').forEach((f) => {
        const bad = !f.value.trim();
        f.classList.toggle('bad', bad);
        f.setAttribute('aria-invalid', String(bad));
        if (bad && good) { f.focus(); good = false; }
      });
      if (good && ok) { ok.hidden = false; form.reset(); }
    });
  });
})();
