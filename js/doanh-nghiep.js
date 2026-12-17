/* Trang Tư vấn doanh nghiệp: parallax ảnh đầu mục */
(() => {
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Phương án 1: parallax ảnh đầu mục */
  if (body.classList.contains('opt1') && !reduce && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    document.querySelectorAll('.e-hero').forEach((h) => {
      gsap.fromTo(h.querySelector('.e-hero-img'), { yPercent: -10 }, {
        yPercent: 10, ease: 'none',
        scrollTrigger: { trigger: h, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  }

})();
