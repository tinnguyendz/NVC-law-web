/* NVC Law Firm – Option 4: cover cuộn xuyên hành lang → mở cửa → phòng xử án.
   Mô hình camera: lớp ở độ sâu D phóng theo D / (D − c), c là quãng camera đã đi.
   Kiểm tra: thêm ?p=0.55 để ghim cảnh ở một mốc. */
(() => {
  const root = document.documentElement;
  if (root.getAttribute('data-op') !== '4') return;
  const sec = document.getElementById('c4');
  const pin = document.getElementById('c4Pin');
  if (!sec || !pin) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const $ = (s) => pin.querySelector(s);
  const $$ = (s) => Array.prototype.slice.call(pin.querySelectorAll(s));
  const MOUSE = { 10: 4, 7.2: 8, 5.2: 12, 4.1: 16, 3: 22 }; // px lệch theo chuột theo độ sâu
  const layers = $$('.c4-ly').map((el) => {
    const D = parseFloat(el.dataset.d);
    return { el, D, m: MOUSE[D] || 4, col: D < 10 };
  });
  const stage = $('.c4-stage'), doors = $('.c4-doors');
  const doorOld = $('.c4-dcu'), leafL = $('.c4-leaf--l'), leafR = $('.c4-leaf--r'), glow = $('.c4-hole-glow');
  const court = $('.c4-court'), flash = $('.c4-flash'), veil = $('.c4-veil');
  const rays = $('.c4-rays'), hint = $('.c4-hint'), skip = $('.c4-skip'), top = $('.c4-top');
  const [s1, s2] = $$('.c4-slogan span');
  const shade = document.createElement('div');
  shade.className = 'c4-court-shade';
  court.appendChild(shade);
  const canvas = $('.c4-dust'), ctx = canvas.getContext('2d');

  const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);
  const seg = (v, a, b) => clamp((v - a) / (b - a));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const set = (el, o, tf) => {
    el.style.opacity = String(o);
    el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    if (tf !== undefined) el.style.transform = tf;
  };

  const CAM = 8.0;   // đi hết hành lang, dừng trước cửa (nền D = 10 → phóng 5×)
  const PUSH = 0; // không lao qua cửa: cửa mở → loé sáng → vào thẳng phòng
  const forceP = parseFloat(new URLSearchParams(location.search).get('p'));
  const t0 = performance.now(), INTRO = 1600;

  // Đo bố cục một lần (và khi đổi cỡ). frame() chỉ ghi style.
  const G = {};
  function measure() {
    G.top = sec.getBoundingClientRect().top + window.scrollY;
    G.range = Math.max(sec.offsetHeight - pin.offsetHeight, 1);
    G.w = pin.offsetWidth; G.h = pin.offsetHeight;
    G.sw = stage.offsetWidth;
    doors.style.perspective = Math.round(doors.offsetWidth * 2.4) + 'px';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(G.w * dpr); canvas.height = Math.round(G.h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dirty = true;
  }

  // Bụi sáng lơ lửng trong vệt nắng
  const dust = Array.from({ length: matchMedia('(max-width:700px)').matches ? 26 : 64 }, () => ({
    x: Math.random(), y: Math.random() * 0.85, r: 0.6 + Math.random() * 1.9,
    a: 0.25 + Math.random() * 0.55, sp: 0.004 + Math.random() * 0.012, ph: Math.random() * 6.28,
  }));
  function drawDust(now, c, fade) {
    ctx.clearRect(0, 0, G.w, G.h);
    if (fade <= 0.01) return;
    const cx = G.w / 2, cy = G.h * 0.56, k = 1 + c * 0.22, t = now / 1000;
    for (const d of dust) {
      const y0 = (d.y - t * d.sp) % 0.85;
      const yy = (y0 < 0 ? y0 + 0.85 : y0) + 0.05;
      const x = cx + ((d.x + Math.sin(t * 0.6 + d.ph) * 0.006) * G.w - cx) * k;
      const y = cy + (yy * G.h - cy) * k;
      if (x < -10 || x > G.w + 10 || y < -10 || y > G.h + 10) continue;
      ctx.globalAlpha = d.a * fade * (0.6 + 0.4 * Math.sin(t * 1.3 + d.ph));
      ctx.fillStyle = '#fff3d0';
      ctx.beginPath(); ctx.arc(x, y, d.r * Math.min(k, 2.4), 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  let p = 0, mx = 0, my = 0, tmx = 0, tmy = 0, visible = true, dirty = true;
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    tmx = (e.clientX / window.innerWidth) * 2 - 1;
    tmy = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    pin.classList.toggle('is-live', visible);
  }).observe(sec);

  pin.classList.add('c4-intro');

  function frame(now) {
    requestAnimationFrame(frame);
    const target = clamp((window.scrollY - G.top) / G.range);
    // ra khỏi màn hình thì dừng, nhưng chỉ sau khi đã về đúng trạng thái cuối (cuộn nhanh qua cover)
    if (!visible && Math.abs(target - p) < 0.002) return;
    const introT = clamp((now - t0) / INTRO);
    p = isNaN(forceP) ? (visible ? p + (target - p) * 0.14 : target) : forceP;
    mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;

    // 1. Mở màn: lớp mờ + logo + tên + 2 nút tan đi
    const vo = 1 - seg(p, 0, 0.08);
    set(veil, vo, `translateY(${-seg(p, 0, 0.08) * 24}px)`);
    set(hint, 1 - seg(p, 0, 0.03));
    set(top, 1 - seg(p, 0.5, 0.6));

    // 2. Camera lướt dọc hành lang rồi lao qua cửa
    const walk = inOut(seg(p, 0.05, 0.5));
    const push = inOut(seg(p, 0.52, 0.64));
    const c = CAM * walk + PUSH * push;
    const intro = 1 + 0.05 * (1 - ease(introT)); // lúc tải trang: cảnh lùi nhẹ về vị trí
    const mk = 1 - seg(p, 0.45, 0.55); // tắt lệch chuột khi tới cửa
    const stageOn = p < 0.61;
    stage.style.visibility = stageOn ? 'visible' : 'hidden';
    if (stageOn) {
      for (const L of layers) {
        // camera đã đi qua lớp (c ≥ D) thì công thức ra số âm, lật ảnh: ẩn hẳn
        const s = L.D - c > 0.05 ? Math.min(L.D / (L.D - c), 24) * intro : 99;
        const op = L.col ? clamp((6 - s) / 2.5) : 1;
        if (op < 0.01) { L.el.style.visibility = 'hidden'; continue; }
        L.el.style.visibility = 'visible';
        L.el.style.opacity = String(op);
        L.el.style.transform = `translate3d(${(-mx * L.m * mk).toFixed(2)}px,${(-my * L.m * 0.5 * mk).toFixed(2)}px,0) scale(${s.toFixed(4)})`;
      }
      // Cửa cũ (cắt từ cảnh, độ phân giải thấp) chuyển dần sang cửa nét đặt khít cùng chỗ, trước khi phóng to
      doorOld.style.opacity = String(1 - seg(p, 0.1, 0.3));
      // 3. Cửa mở vào trong, ánh sáng tràn qua khe
      const open = inOut(seg(p, 0.46, 0.57));
      leafL.style.transform = `rotateY(${(open * 84).toFixed(2)}deg)`;
      leafR.style.transform = `rotateY(${(-open * 84).toFixed(2)}deg)`;
      glow.style.opacity = '1'; // sau cửa chỉ là ánh sáng
    }
    set(rays, (1 - seg(p, 0.45, 0.56)) * (0.85 + 0.15 * Math.sin(now / 2400)), `translate3d(${(mx * 26).toFixed(1)}px,${(my * 10).toFixed(1)}px,0)`);

    // 4. Loé sáng phủ khung, tan dần lộ phòng xử án
    set(flash, clamp(ease(seg(p, 0.55, 0.6)) - seg(p, 0.615, 0.68)));
    const ci = seg(p, 0.6, 0.605); // đổi cảnh lúc loé sáng phủ kín; giữ phòng xử án tới hết cover
    set(court, ci);

    // 5. Slogan giữa khung
    const out = 1 - seg(p, 0.9, 0.96);
    const a1 = ease(seg(p, 0.7, 0.77)), a2 = ease(seg(p, 0.74, 0.81));
    set(s1, a1 * out, `translateY(${((1 - a1) * 28 - (1 - out) * 16).toFixed(1)}px)`);
    set(s2, a2 * out, `translateY(${((1 - a2) * 28 - (1 - out) * 16).toFixed(1)}px)`);
    shade.style.opacity = String(seg(p, 0.66, 0.76) * out);
    $('.c4-slogan').style.setProperty('--ln', String(ease(seg(p, 0.76, 0.84)) * out));

    set(skip, 1 - seg(p, 0.94, 0.99));
    drawDust(now, c, 1 - seg(p, 0.42, 0.55));
    dirty = false;
  }

  measure();
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  requestAnimationFrame(frame);
})();
