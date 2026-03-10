// ── CURSOR ──
const cur = document.getElementById('cursor');
const rng = document.getElementById('cursor-ring');
let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cur.style.left = mx + 'px'; cur.style.top = my + 'px';
});
(function loop() {
  rx += (mx - rx) * .12; ry += (my - ry) * .12;
  rng.style.left = rx + 'px'; rng.style.top = ry + 'px';
  requestAnimationFrame(loop);
})();
document.querySelectorAll('a,button,.skill-tile,.project-row,.timeline-item,.contact-item').forEach(el => {
  el.addEventListener('mouseenter', () => { cur.style.width = '20px'; cur.style.height = '20px'; cur.style.background = 'var(--c2)'; rng.style.width = '60px'; rng.style.height = '60px'; });
  el.addEventListener('mouseleave', () => { cur.style.width = '12px'; cur.style.height = '12px'; cur.style.background = 'var(--c1)'; rng.style.width = '36px'; rng.style.height = '36px'; });
});

// ── PARTICLE CANVAS ──
const cv = document.getElementById('bg-canvas'), cx = cv.getContext('2d');
let W, H, pts = [];
function rsz() { W = cv.width = innerWidth; H = cv.height = innerHeight; }
rsz(); window.addEventListener('resize', () => { rsz(); init(); });

class P {
  constructor() { this.r(); }
  r() {
    this.x = Math.random() * W; this.y = Math.random() * H;
    this.vx = (Math.random() - .5) * .3; this.vy = (Math.random() - .5) * .3;
    this.rad = Math.random() * 1.4 + .3; this.a = Math.random() * .4 + .1;
    this.col = Math.random() > .5 ? '0,207,255' : '0,255,178';
  }
  u() { this.x += this.vx; this.y += this.vy; if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.r(); }
  d() { cx.beginPath(); cx.arc(this.x, this.y, this.rad, 0, Math.PI * 2); cx.fillStyle = `rgba(${this.col},${this.a})`; cx.fill(); }
}
function init() { pts = []; for (let i = 0; i < Math.floor(W * H / 12000); i++) pts.push(new P()); }
init();

let mox = W / 2, moy = H / 2;
document.addEventListener('mousemove', e => { mox = e.clientX; moy = e.clientY; });
(function draw() {
  cx.clearRect(0, 0, W, H);
  const g = cx.createRadialGradient(mox, moy, 0, mox, moy, 250);
  g.addColorStop(0, 'rgba(0,207,255,.05)'); g.addColorStop(1, 'transparent');
  cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d = Math.sqrt(dx * dx + dy * dy);
      if (d < 120) { cx.beginPath(); cx.moveTo(pts[i].x, pts[i].y); cx.lineTo(pts[j].x, pts[j].y); cx.strokeStyle = `rgba(0,207,255,${(1 - d / 120) * .12})`; cx.lineWidth = .5; cx.stroke(); }
    }
  }
  pts.forEach(p => { p.u(); p.d(); });
  requestAnimationFrame(draw);
})();

// ── SCROLL PROGRESS BAR ──
const bar = document.getElementById('scroll-bar');
function updateBar() {
  const total = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = (total > 0 ? scrollY / total * 100 : 0) + '%';
}
window.addEventListener('scroll', updateBar, { passive: true });
updateBar();

// ── NAV — active link + solid bg on scroll ──
const secs = [...document.querySelectorAll('section[id]')];
const lnks = [...document.querySelectorAll('.nav-links a')];
window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', scrollY > 60);
  let cur = '';
  secs.forEach(s => { if (scrollY >= s.offsetTop - 220) cur = s.id; });
  lnks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
}, { passive: true });

// ── PAGE TRANSITION (curtain slices on nav/CTA clicks) ──
const slices = [...document.querySelectorAll('.pt-s')];
function doTransition(id) {
  // Slices drop down
  slices.forEach((s, i) => setTimeout(() => {
    s.style.transition = 'transform .28s cubic-bezier(.4,0,.2,1)';
    s.style.transformOrigin = 'top';
    s.style.transform = 'scaleY(1)';
  }, i * 35));
  // Jump to section + slices retract
  setTimeout(() => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: Math.max(0, el.offsetTop - 80), behavior: 'instant' });
    slices.forEach((s, i) => setTimeout(() => {
      s.style.transition = 'transform .3s cubic-bezier(.4,0,.2,1)';
      s.style.transformOrigin = 'bottom';
      s.style.transform = 'scaleY(0)';
    }, i * 35));
  }, 380);
}
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => { e.preventDefault(); doTransition(a.getAttribute('href').slice(1)); });
});

// ── SCROLL REVEAL — single clean observer ──
// Adds .show to .anim elements when they enter the viewport
// CSS handles the actual animation (no opacity:0 at section level — only elements)
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('show');
      // Trigger skill bar fills when tile appears
      e.target.querySelectorAll('.st-bar-fill').forEach(b => b.style.width = b.dataset.width + '%');
    }
  });
}, { threshold: 0.05 });

document.querySelectorAll('.anim').forEach(el => io.observe(el));
