const $ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = v => Math.min(1, Math.max(0, v));
document.documentElement.classList.add('js');

const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0.15 });
$('.reveal').forEach(el => io.observe(el));

const about = document.querySelector('.words');
about.innerHTML = about.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
const words = $('.words span'), cards = $('.card'), line = document.querySelector('.timeline');
cards.forEach((c, i) => c.style.setProperty('--i', i));

// Cards too tall for the screen scroll normally instead of sticking
const fit = () => cards.forEach((c, i) => c.classList.toggle('tall', c.offsetHeight > innerHeight - 100 - i * 16));

let queued = false;
function update() {
  queued = false;
  const root = document.documentElement, vh = innerHeight;
  root.style.setProperty('--p', scrollY / Math.max(1, root.scrollHeight - vh));
  if (calm) return;
  root.style.setProperty('--h', clamp(scrollY / vh));

  const r = about.getBoundingClientRect();
  const lit = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.3)) * words.length;
  words.forEach((w, i) => w.classList.toggle('on', i < lit));

  // Each card shrinks slightly as the next one slides over it
  cards.forEach((c, i) => {
    const next = cards[i + 1];
    if (!next) return;
    const covered = clamp((vh - next.getBoundingClientRect().top) / (vh - 110));
    c.style.setProperty('--s', 1 - covered * 0.06);
  });

  line.style.setProperty('--t', clamp((vh * 0.8 - line.getBoundingClientRect().top) / line.offsetHeight));
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', () => { fit(); queue(); });
document.fonts.ready.then(() => { fit(); queue(); });
fit(); update();
