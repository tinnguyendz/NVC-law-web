/* NVC Law Firm – dùng chung mọi trang: cuộn mượt (Lenis), header, menu mobile, cuộn tới mục (#anchor). */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };

  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.12, smoothWheel: true });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
  }

  var hdr = $('.hdr'), btn = $('#menuBtn'), nav = $('#nav');
  function onScroll() { hdr.classList.toggle('solid', window.pageYOffset > 24 || nav.classList.contains('open')); }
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

  function scrollToEl(el) {
    var top = el.getBoundingClientRect().top + window.pageYOffset - hdr.offsetHeight - 8;
    if (lenis) lenis.scrollTo(top, { duration: 1 });
    else window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
  }
  // Liên kết #mục trong cùng trang (tìm theo id hoặc data-anchor)
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"], a[href*=".html#"]');
    if (!a) return;
    var url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash || url.hash === '#noidung') return;
    var id = url.hash.slice(1);
    var el = document.getElementById(id) || document.querySelector('[data-anchor="' + id + '"]');
    if (!el) return;
    e.preventDefault();
    setMenu(false);
    scrollToEl(el);
    history.replaceState(null, '', url.hash);
  });
  // Mở trang kèm #mục từ trang khác
  window.addEventListener('load', function () {
    if (!location.hash) return;
    var el = document.getElementById(location.hash.slice(1));
    if (el) setTimeout(function () { scrollToEl(el); }, 80);
  });
})();
