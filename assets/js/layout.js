/* ============================================================================
   layout.js — shared header + footer, injected on every page.
   Set <body data-page="home|projects|blog|publications"> for aria-current.
   ========================================================================== */

const EMAIL = 'developeruche@gmail.com';
const SOCIALS = {
  github: 'https://github.com/developeruche',
  x: 'https://x.com/developeruche',
  linkedin: 'https://www.linkedin.com/in/developeruche',
  hackmd: 'https://hackmd.io/@0xdeveloperuche',
};

// Root-absolute hrefs so the shared header/footer work at any URL depth
// (e.g. blog posts served from /blog/<slug>/), not just root-level pages.
const NAV = [
  { key: 'home', label: 'Home', href: '/' },
  { key: 'projects', label: 'Projects', href: '/projects' },
  { key: 'blog', label: 'Blogs', href: '/blog' },
  { key: 'publications', label: 'Publications', href: '/publications' },
  { key: 'notes', label: 'Notes', href: '/notes' },
];

function renderHeader(active) {
  const links = NAV.map((n) => {
    const cur = n.key === active ? ' aria-current="page"' : '';
    return `<a href="${n.href}"${cur}>${n.label}</a>`;
  }).join('');

  return `
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <nav class="nav" aria-label="Primary">
      <a class="nav-brand" href="/" aria-label="Developer Uche — home">
        <img src="/assets/main/logo.png" alt="" width="32" height="32" />
        <span class="logo-word">developeruche</span>
      </a>
      <nav class="nav-links" id="nav-links" aria-label="Sections">${links}</nav>
      <div class="nav-right">
        <button class="theme-toggle" type="button" aria-label="Switch to dark theme">
          <svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>
          <svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
        </button>
        <a class="btn-secondary btn-sm nav-contact" href="mailto:${EMAIL}">Email me</a>
        <button class="nav-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="nav-links"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
      </div>
    </nav>
  </header>`;
}

function renderFooter() {
  return `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-top">
        <p class="footer-mission">Blockchain engineer &amp; researcher building high-performance, secure infrastructure across the EVM, ZK, and zkVM stack.</p>
        <div class="footer-cols">
          <div class="footer-col">
            <h4>Contact</h4>
            <a href="mailto:${EMAIL}">${EMAIL}</a>
          </div>
          <div class="footer-col">
            <h4>Socials</h4>
            <a href="${SOCIALS.github}" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="${SOCIALS.x}" target="_blank" rel="noopener noreferrer">X</a>
            <a href="${SOCIALS.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href="${SOCIALS.hackmd}" target="_blank" rel="noopener noreferrer">HackMD</a>
          </div>
          <div class="footer-col">
            <h4>Pages</h4>
            ${NAV.map((n) => `<a href="${n.href}">${n.label}</a>`).join('')}
          </div>
          <div class="footer-col">
            <h4>Resources</h4>
            <a href="/python-cheatsheet">Python Cheat Sheet</a>
            <a href="/cv/">CV / Résumé</a>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} Nwele Uchenna David</span>
        <a href="/feed.xml">RSS feed</a>
      </div>
    </div>
  </footer>`;
}

// ── Theme toggle ──────────────────────────────────────────────────────────
// The page follows the OS theme until the visitor clicks the toggle. A click
// flips the theme; if that lands back on the OS theme the saved choice is
// cleared, so the site goes back to following the OS. theme.js re-applies a
// saved choice in <head> before first paint.
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
const currentTheme = () =>
  document.documentElement.getAttribute('data-theme') || (systemDark.matches ? 'dark' : 'light');

function setupThemeToggle() {
  const btn = document.querySelector('.theme-toggle');
  if (!btn) return;
  const sync = () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    btn.setAttribute('aria-label', `Switch to ${next} theme`);
    btn.title = `Switch to ${next} theme`;
  };
  btn.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    const system = systemDark.matches ? 'dark' : 'light';
    const root = document.documentElement;
    try {
      if (next === system) { root.removeAttribute('data-theme'); localStorage.removeItem('theme'); }
      else { root.setAttribute('data-theme', next); localStorage.setItem('theme', next); }
    } catch {
      root.setAttribute('data-theme', next);
    }
    sync();
  });
  systemDark.addEventListener('change', sync);
  sync();
}

export function mountLayout() {
  const active = document.body.dataset.page || '';
  const headerHost = document.getElementById('site-header');
  const footerHost = document.getElementById('site-footer');
  if (headerHost) headerHost.innerHTML = renderHeader(active);
  if (footerHost) footerHost.innerHTML = renderFooter();

  setupThemeToggle();

  // Article code blocks: highlighting + copy button, loaded only when needed.
  if (document.querySelector('.post-body pre > code')) {
    import('./code.js').then((m) => m.enhanceCode()).catch((e) => console.warn(e));
  }

  // Mobile menu toggle
  const toggle = document.querySelector('.nav-toggle');
  const links = document.getElementById('nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
  }
}

export { EMAIL, SOCIALS };
