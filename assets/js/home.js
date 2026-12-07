import { mountLayout } from './layout.js';
import { fetchJSON, highlights, card, listItem, el, observeReveals, stateMessage } from './data.js';

mountLayout();

// Render a highlight section grid into a host element.
async function renderHighlights(host, path, opts = {}) {
  const { filter, sort, cardFn, count = 4, countKey, countUnfiltered } = opts;
  try {
    stateMessage(host, 'loading', 'Loading…');
    let items = await fetchJSON(path);
    const all = items.length;
    if (filter) items = items.filter(filter);
    if (sort) items = [...items].sort(sort);
    const picks = highlights(items, count);
    if (countKey) setCount(countKey, countUnfiltered ? all : items.length, picks.length);
    host.innerHTML = '';
    if (!picks.length) { stateMessage(host, 'empty', 'Nothing here yet.'); return; }
    picks.forEach((item) => host.appendChild(cardFn(item)));
  } catch (e) {
    stateMessage(host, 'error', `Failed to load. ${e.message}`);
  }
}

// The "See all" link in each section head states the real total when the
// section shows only part of the list ("All 31 posts →").
function setCount(key, total, shown) {
  const link = document.querySelector(`[data-count-for="${key}"]`);
  if (!link || total <= shown) return;
  link.firstChild.textContent = `All ${total} ${link.dataset.noun} `;
}

const fmtDate = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});

// Hero "Latest": the newest dated notes and papers. Blog posts are left out
// because most carry their migration date, not their real publication date.
async function renderLatest(host, n = 4) {
  if (!host) return;
  try {
    const [notes, pubs] = await Promise.all([
      fetchJSON('data/notes.json'), fetchJSON('data/publications.json'),
    ]);
    const items = [
      ...notes.filter((x) => x.date && x.link).map((x) => ({ date: x.date, type: 'Note', title: x.title, href: x.link })),
      ...pubs.filter((x) => x.date).map((x) => ({ date: x.date, type: 'Paper', title: x.title, href: `/publications/${x.slug}/` })),
    ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, n);
    host.replaceChildren(...items.map((it) => el('li', {}, [
      el('a', { href: it.href }, [
        el('time', { class: 'latest-date', datetime: it.date, text: fmtDate(it.date) }),
        el('span', { class: 'latest-type', text: it.type }),
        el('span', { class: 'latest-title', text: it.title }),
      ]),
    ])));
  } catch { host.closest('.latest')?.remove(); }
}

// Card builders per dataset
const pubCard = (p) => card({ title: p.title, tags: p.tags, body: p.abstract, links: p.links, featured: true, noMedia: true });
// Blogs render as full-width rows (same component as /blog), not grid cards.
const blogRow = (b) => listItem({ title: b.title, excerpt: b.excerpt, tags: b.tags, href: b.link, thumbnail: b.thumbnail });
const projCard = (p) => card({ title: p.name, tags: p.tags, body: p.description, links: p.links, noMedia: true });
const noteCard = (n) => card({
  title: n.title, tags: n.tags, body: n.excerpt, featured: true, noMedia: true,
  links: n.links && n.links.length ? n.links : (n.link ? [{ label: 'READ NOTE', url: n.link }] : null),
});

// Companies strip
async function renderCompanies(host) {
  try {
    const companies = await fetchJSON('data/companies.json');
    host.innerHTML = '';
    companies.forEach((c) => {
      const logo = el('div', { class: 'company-logo' });
      if (c.logo) logo.appendChild(el('img', { src: c.logo, alt: c.name || 'Company logo', loading: 'lazy' }));
      else logo.appendChild(el('div', { class: 'card-media--skeleton skeleton-shimmer' }));

      const item = el('div', { class: 'company-item' }, [
        logo,
        c.name ? el('span', { class: 'company-name', text: c.name }) : null,
        el('span', { class: 'company-nature', text: c.nature || '—' }),
      ]);
      host.appendChild(item);
    });
  } catch { /* non-critical strip */ }
}

renderHighlights(document.getElementById('pub-grid'), 'data/publications.json', { cardFn: pubCard, countKey: 'pub' });
renderHighlights(document.getElementById('blog-grid'), 'data/blog.json', { cardFn: blogRow, count: 6, countKey: 'blog' });
renderHighlights(document.getElementById('os-grid'), 'data/os-n-projects.json', { filter: (p) => p.type === 'contribution', cardFn: projCard, count: 6, countKey: 'os' });
renderHighlights(document.getElementById('proj-grid'), 'data/os-n-projects.json', { filter: (p) => p.type === 'personal', cardFn: projCard, count: 6, countKey: 'proj' });
// The home page shows only the 4 most recent notes from these categories;
// "View all notes" leads to /notes for the rest. AI notes are published under
// /notes but deliberately kept off the landing page. Undated entries sort last.
const HOME_NOTE_CATEGORIES = new Set(['cryptography-zkp', 'blockchain']);
renderHighlights(document.getElementById('notes-grid'), 'data/notes.json', {
  filter: (n) => HOME_NOTE_CATEGORIES.has(n.category),
  sort: (a, b) => (b.date || '').localeCompare(a.date || ''),
  cardFn: noteCard,
  count: 4,
  countKey: 'notes',
  countUnfiltered: true, // the link goes to /notes, which lists every category
});
renderCompanies(document.getElementById('companies-row'));
renderLatest(document.getElementById('latest-list'));

observeReveals();
