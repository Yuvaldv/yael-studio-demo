/* The material board becomes the room. Six swatches cut from Yael's own photos sit on a sample board. On scroll each one
   travels to the exact spot in her finished living room where that material lives (fractions of img/living.jpg, mapped
   through object-fit: cover and the photo's own slow zoom), shrinks into a pin that keeps its label, and the room
   fills the screen behind it. Swatches without a place in the mobile crop (data-m="0") fade out on small screens. */
(() => {
  const hero = document.querySelector("[data-hero]");
  if (!hero) return;
  const stage = hero.querySelector(".hero__stage"), photo = hero.querySelector(".room img");
  const sws = [...hero.querySelectorAll("[data-sw]")].map((el) => ({
    el, lab: el.querySelector("figcaption"), x: +el.dataset.x, y: +el.dataset.y, k: +el.dataset.k, r: +el.dataset.r, fx: +el.dataset.fx, fy: +el.dataset.fy, m: el.dataset.m === "1",
  }));
  const caps = [...hero.querySelectorAll("[data-caps] li")];
  const IW = 1264, IH = 842;
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ramp = (p, a, z) => clamp((p - a) / (z - a));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  let W, H, mob, B, base, last = -1;
  function measure() {
    W = stage.clientWidth; H = stage.clientHeight; mob = W < 900;
    B = mob ? { x: W * 0.05, y: H * 0.56, w: W * 0.9, h: H * 0.34 } : { x: W * 0.04, y: H * 0.16, w: W * 0.52, h: H * 0.72 };
    base = mob ? Math.min(W * 0.24, H * 0.13) : Math.min(W * 0.13, H * 0.21);
  }
  function update(p) {
    if (W === undefined) measure();
    stage.style.setProperty("--p", p.toFixed(4));
    const ph = ramp(p, 0.15, 0.45);
    stage.style.setProperty("--ph", ph.toFixed(3));
    const z = 1.08 - 0.08 * ease(ramp(p, 0.2, 1));
    photo.style.transform = `scale(${z.toFixed(4)})`;
    const s = Math.max(W / IW, H / IH), dw = IW * s, dh = IH * s;
    const ox = (W - dw) * (mob ? 0.76 : 0.5), oy = (H - dh) * 0.5;
    sws.forEach((o, i) => {
      const t = ease(ramp(p, 0.12 + i * 0.05, 0.5 + i * 0.05));
      const size0 = base * o.k;
      const x0 = B.x + Math.min(o.x * B.w, B.w - size0), y0 = B.y + Math.min(o.y * B.h, B.h - size0 - 30);
      const cx0 = x0 + size0 / 2, cy0 = y0 + size0 / 2;
      let cx, cy, size, op = 1;
      if (mob && !o.m) {
        cx = cx0; cy = cy0; size = size0 * (1 - 0.3 * t); op = 1 - t;
      } else {
        const tx = W / 2 + (ox + o.fx * dw - W / 2) * z, ty = H / 2 + (oy + o.fy * dh - H / 2) * z;
        cx = lerp(cx0, tx, t); cy = lerp(cy0, ty, t); size = lerp(size0, 18, t);
      }
      const st = o.el.style;
      st.width = st.height = size.toFixed(1) + "px";
      st.transform = `translate(${(cx - size / 2).toFixed(1)}px, ${(cy - size / 2).toFixed(1)}px) rotate(${(o.r * (1 - t)).toFixed(2)}deg)`;
      st.opacity = op.toFixed(3);
      const half = o.lab.offsetWidth / 2 + 8; // keep the label on screen
      st.setProperty("--lx", (Math.max(0, half - cx) - Math.max(0, cx + half - W)).toFixed(1) + "px");
      st.setProperty("--t", t.toFixed(3));
      o.el.classList.toggle("is-pin", t > 0.98);
    });
    const cap = p < 0.15 ? 0 : p < 0.4 ? 1 : p < 0.68 ? 2 : 3;
    if (cap !== last) { last = cap; caps.forEach((li, i) => li.classList.toggle("is-now", i === cap)); }
  }
  window.HERO = { update };
  addEventListener("resize", () => { measure(); update(+stage.style.getPropertyValue("--p") || 0); });
  update(0);
})();
