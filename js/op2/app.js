/* NVC Law Firm – Trang chủ: cuộn mượt (Lenis), header, menu mobile, form demo. Chuyển động tối giản theo unslop. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };

  var root = document.documentElement;
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.12, smoothWheel: true });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
  }

  var hdr = $('.hdr');
  function onScroll() { hdr.classList.toggle('solid', window.pageYOffset > 24 || nav.classList.contains('open')); }
  var btn = $('#menuBtn'), nav = $('#nav');
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
    onScroll();
    if (lenis) open ? lenis.stop() : lenis.start();
  }
  btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); } });

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (href === '#noidung') return;
    var el = document.getElementById(href.slice(1));
    var op = root.getAttribute('data-op');
    if (op === '3' || op === '4') el = document.querySelector('[data-anchor="' + href.slice(1) + '"]') || el;
    if (!el) return;
    e.preventDefault();
    setMenu(false);
    var top = href === '#top' ? 0 : el.getBoundingClientRect().top + window.pageYOffset - hdr.offsetHeight + 1;
    if (lenis) lenis.scrollTo(top, { duration: 1 });
    else window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* Chuyển phương án: Option 1 có cột trụ, Option 2 không cột */
  var opBtns = Array.prototype.slice.call(document.querySelectorAll('[data-set-op]'));
  function setOp(op) {
    root.setAttribute('data-op', op);
    opBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-set-op') === op)); });
    try { localStorage.setItem('nvc-op', op); } catch (e) {}
    try { var u = new URL(location.href); u.searchParams.set('op', op); history.replaceState(null, '', u); } catch (e) {}
  }
  opBtns.forEach(function (b) { b.addEventListener('click', function () {
    var next = b.getAttribute('data-set-op'), prev = root.getAttribute('data-op');
    setOp(next);
    // Option 4 có cover cuộn riêng (js/cover4.js): tải lại trang để khởi tạo / gỡ sạch
    if (next !== prev && (next === '4' || prev === '4')) { window.scrollTo(0, 0); location.reload(); }
  }); });
  setOp(root.getAttribute('data-op') || '4');

  var form = $('#bookForm'), ok = $('#formOk');
  function fail(input, id, msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', id); $('#' + id).textContent = msg; }
  function clear(input, id) { input.removeAttribute('aria-invalid'); $('#' + id).textContent = ''; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    ok.hidden = true;
    var n = form.elements.name, c = form.elements.contact, good = true, v = c.value.trim();
    clear(n, 'e-name'); clear(c, 'e-contact');
    if (!n.value.trim()) { fail(n, 'e-name', 'Vui lòng nhập họ và tên'); good = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && !/^\+?[\d\s.()-]{8,15}$/.test(v)) { fail(c, 'e-contact', 'Nhập số điện thoại hoặc email hợp lệ'); good = false; }
    if (good) { ok.hidden = false; form.reset(); } else { form.querySelector('[aria-invalid="true"]').focus(); }
  });
})();
