// Google Analytics
// Paste the Measurement ID (G-XXXXXXXXXX) between the quotes to switch it on.
const GA_MEASUREMENT_ID = '';

function initAnalytics() {
  if (!GA_MEASUREMENT_ID) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID);
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);
}
initAnalytics();

const root = document.documentElement;

// Theme: each page's <head> sets data-theme before first paint; this flips and remembers it.
function toggleTheme() {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (e) { /* private mode */ }
}
document.querySelector('.theme-toggle')?.addEventListener('click', toggleTheme);

// Phone menu
const menuBtn = document.querySelector('.hamburger');
const menu = document.getElementById('mobileNav');
function setMenu(open) {
  menu.classList.toggle('active', open);
  menuBtn.setAttribute('aria-expanded', open);
}
if (menuBtn && menu) {
  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('active')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('active')) { setMenu(false); menuBtn.focus(); }
  });
}

// Search and category filters
const searchInput = document.getElementById('searchInput');
const cards = [...document.querySelectorAll('#productGrid .product-card')];
if (searchInput && cards.length) {
  const buttons = [...document.querySelectorAll('.filter-btn')];
  const status = document.getElementById('listStatus');
  const none = document.getElementById('noResults');
  const words = cards.map(c => (c.textContent + ' ' + (c.dataset.search || '')).toLowerCase());
  let active = 'all';

  const apply = () => {
    const terms = searchInput.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    cards.forEach((card, i) => {
      const ok = (active === 'all' || card.dataset.category === active) && terms.every(t => words[i].includes(t));
      card.hidden = !ok;
      if (ok) shown++;
    });
    none.style.display = shown ? 'none' : 'block';
    status.textContent = shown + (shown === 1 ? ' review' : ' reviews');
  };
  const setFilter = f => {
    active = buttons.some(b => b.dataset.filter === f) ? f : 'all';
    buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === active));
    apply();
  };
  const toList = () => document.getElementById('reviews').scrollIntoView();

  buttons.forEach(b => b.addEventListener('click', () => setFilter(b.dataset.filter)));
  searchInput.addEventListener('input', apply);
  document.querySelector('.search-box').addEventListener('submit', e => { e.preventDefault(); searchInput.blur(); toList(); });
  // Category links work without JavaScript too: they point at ?cat=...
  document.addEventListener('click', e => {
    const link = e.target.closest('a[data-filter]');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    searchInput.value = '';
    setFilter(link.dataset.filter);
    toList();
  });

  const params = new URLSearchParams(location.search);
  if (params.get('q')) searchInput.value = params.get('q');
  setFilter(params.get('cat') || 'all');
  if (params.get('q') || params.get('cat')) toList();
}

// Phone buy bar: out of the way while another buy button is on screen
const bar = document.querySelector('.buy-bar');
if (bar && 'IntersectionObserver' in window) {
  const seen = new Set();
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
    bar.classList.toggle('away', seen.size > 0);
  });
  document.querySelectorAll('main .buy-link').forEach(b => io.observe(b));
}
