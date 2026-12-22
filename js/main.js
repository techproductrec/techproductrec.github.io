// ===== Google Analytics =====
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

// ===== Theme Toggle =====
function initTheme() {
  const saved = localStorage.getItem('theme');
  if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.setAttribute('data-theme', 'dark');
    updateThemeIcon(true);
  }
}

function toggleTheme() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  if (isDark) {
    document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('theme', 'light');
    updateThemeIcon(false);
  } else {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
    updateThemeIcon(true);
  }
}

function updateThemeIcon(isDark) {
  const btn = document.querySelector('.theme-toggle');
  if (btn) {
    btn.innerHTML = isDark ? '☀️' : '🌙';
    btn.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  }
}

// ===== Mobile Navigation =====
function toggleMobileNav() {
  const nav = document.getElementById('mobileNav');
  const hamburger = document.querySelector('.hamburger');
  if (nav) {
    nav.classList.toggle('active');
    if (hamburger) {
      hamburger.classList.toggle('active');
    }
  }
}

// ===== Navbar Scroll Effect =====
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 10) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

// ===== Search & Filter =====
function initSearchFilter() {
  const searchInput = document.getElementById('searchInput');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('#productGrid .product-card');
  const noResults = document.querySelector('.no-results');

  if (!searchInput || !cards.length) return;

  let activeFilter = 'all';

  function setFilter(filter) {
    activeFilter = filter;
    filterBtns.forEach(b => b.classList.remove('active'));
    const matchingBtn = document.querySelector(`.filter-btn[data-filter="${filter}"]`);
    if (matchingBtn) matchingBtn.classList.add('active');
    filterCards();
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      setFilter(btn.dataset.filter);
    });
  });

  searchInput.addEventListener('input', filterCards);

  // Category from the address, e.g. /?cat=tv
  const urlParams = new URLSearchParams(window.location.search);
  const catParam = urlParams.get('cat');
  if (catParam && catParam !== 'all') {
    setFilter(catParam);
  }

  // Search from the address, e.g. /?q=monitor
  const queryParam = urlParams.get('q');
  if (queryParam) {
    searchInput.value = queryParam;
    filterCards();
    document.getElementById('reviews')?.scrollIntoView();
  }

  function filterCards() {
    const query = searchInput.value.toLowerCase().trim();
    let visibleCount = 0;

    cards.forEach(card => {
      const title = card.querySelector('h3')?.textContent.toLowerCase() || '';
      const desc = card.querySelector('.product-desc')?.textContent.toLowerCase() || '';
      const category = card.dataset.category.toLowerCase();

      const matchesSearch = !query || title.includes(query) || desc.includes(query);
      const matchesFilter = activeFilter === 'all' || category === activeFilter;

      if (matchesSearch && matchesFilter) {
        card.style.display = '';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    if (noResults) {
      noResults.style.display = visibleCount === 0 ? 'block' : 'none';
    }
  }

  // Expose setFilter globally for onclick handlers
  window.setFilter = setFilter;
}

// ===== Smooth Scroll for Anchor Links =====
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => {
  initAnalytics();
  initTheme();
  initNavbar();
  initSearchFilter();
  initSmoothScroll();
});
