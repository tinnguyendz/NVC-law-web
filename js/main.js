(function () {
  var root = document.documentElement;
  var header = document.querySelector('.site-header');
  var btn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');

  // Menu mobile
  function setMenu(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
  }
  btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  // Bóng đổ header khi cuộn
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Hiện dần khi cuộn
  var items = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  // Form demo: chỉ kiểm tra dữ liệu, không gửi đi
  var form = document.getElementById('contactForm');
  var ok = document.getElementById('formOk');
  function fail(input, errId, msg) {
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', errId);
    document.getElementById(errId).textContent = msg;
  }
  function clear(input, errId) {
    input.removeAttribute('aria-invalid');
    document.getElementById(errId).textContent = '';
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    ok.hidden = true;
    var name = form.elements.name, contact = form.elements.contact, good = true;
    clear(name, 'e-name'); clear(contact, 'e-contact');
    if (!name.value.trim()) { fail(name, 'e-name', 'Vui lòng nhập họ và tên.'); good = false; }
    var v = contact.value.trim();
    var isMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    var isTel = /^\+?[\d\s.()-]{8,15}$/.test(v);
    if (!isMail && !isTel) { fail(contact, 'e-contact', 'Nhập số điện thoại hoặc email hợp lệ.'); good = false; }
    if (good) { ok.hidden = false; form.reset(); }
    else { (form.querySelector('[aria-invalid="true"]') || form).focus(); }
  });
})();
