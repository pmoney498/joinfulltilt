/* V2 motion: scroll reveals (staggered), count-up numbers, 3D tilt that follows the scroll and the
   pointer, a timeline that draws as you scroll, and highlight sweeps. Content is visible by default:
   only elements that start BELOW the first screen are hidden for a reveal, and nothing is hidden at
   all for reduce-motion users or browsers without IntersectionObserver. */
(function () {
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fold = window.innerHeight;

  // 1. reveal targets: section headings, cards, list items, tiles. Children of a group stagger.
  const groups = [".pain", ".vs", ".fit2", ".give2", ".steps3", ".road", ".faq", ".tiles"];
  const singles = [".sec h2", ".sec .over", ".bio p", "blockquote", ".closer h2", ".closer p", ".closer .btn-gold", ".money", ".logos2 p"];
  const targets = [];
  singles.forEach((sel) => document.querySelectorAll(sel).forEach((el) => targets.push([el, 0])));
  groups.forEach((sel) => document.querySelectorAll(sel).forEach((g) => [...g.children].forEach((el, i) => targets.push([el, i]))));
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    targets.forEach(([el, i]) => {
      if (el.getBoundingClientRect().top < fold * 0.95) return;   // already on the first screen: leave visible
      el.classList.add("rv"); el.style.setProperty("--d", Math.min(i, 6) * 90 + "ms");
      io.observe(el);
    });
    // highlight sweeps inside headings
    document.querySelectorAll(".hl-y").forEach((el) => {
      if (el.getBoundingClientRect().top < fold * 0.95) { el.classList.add("swept"); return; }
      const o = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { el.classList.add("swept"); o.disconnect(); } }), { threshold: 0.6 });
      el.classList.add("sweep"); o.observe(el);
    });
  }

  // 2. count-up numbers (the $10K to $20K+ card and the stat tiles)
  function countUp(el, to, fmt) {
    if (reduce) return;
    const t0 = performance.now(), dur = 1100;
    (function step(t) {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(Math.round(to * e));
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
  document.querySelectorAll(".cnt").forEach((el) => countUp(el, +el.dataset.to, (n) => String(n)));
  const tileNums = [...document.querySelectorAll(".tile b")];
  tileNums.forEach((b) => {
    const m = b.textContent.match(/^(\D*)(\d+)(.*)$/);
    if (!m || b.textContent.indexOf(":") >= 0 || b.children.length || b.textContent.indexOf("-") >= 0) return;   // ranges (24-72) and tiles with a unit element stay as written
    const [, pre, num, post] = m;
    if (+num === 0) return;
    countUp(b, +num, (n) => pre + n + post);
  });

  if (reduce) return;

  // 3. 3D tilt: cards lean with the pointer (desktop) and settle with the scroll (phones)
  const tilt = [...document.querySelectorAll(".tile, .money, .g, .vs .col, .steps3 > div, .pain > div, .fit2 > div")];
  tilt.forEach((el) => el.classList.add("tilt"));
  if (window.matchMedia("(hover: hover)").matches) {
    tilt.forEach((el) => {
      el.addEventListener("pointermove", (ev) => {
        const r = el.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
        el.style.transform = "perspective(900px) rotateX(" + (-y * 7).toFixed(2) + "deg) rotateY(" + (x * 9).toFixed(2) + "deg) translateZ(6px)";
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }
  let ticking = false;
  function onScroll() {
    ticking = false;
    const vh = window.innerHeight;
    // (phones: no scroll tilt. Cards flip up flat as they reveal and stay perfectly level at rest.)
    // timeline draws as you scroll through it
    const road = document.querySelector(".road");
    if (road) {
      const r = road.getBoundingClientRect(), k = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (r.height + vh * 0.3)));
      road.style.setProperty("--draw", k.toFixed(3));
    }
    // hero blobs drift with scroll (parallax)
    const y = window.scrollY;
    document.querySelectorAll(".blob").forEach((b, i) => { b.style.translate = "0 " + (y * (0.12 + i * 0.07)).toFixed(1) + "px"; });
  }
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
})();
