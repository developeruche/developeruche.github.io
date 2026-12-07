/* ============================================================================
   code.js — syntax highlighting, language label and copy button for article
   code blocks (.post-body pre > code).

   highlight.js is loaded from cdnjs only on pages that have code, and only the
   grammars a page needs. Blocks with class="language-x" (written by the
   markdown converter) use that language; "text" blocks stay plain. Blocks with
   no class are auto-detected among the languages this site actually uses, and
   left plain when the guess is weak (ASCII diagrams, pseudocode).

   Colours come from --code-* tokens in tokens.css, so both themes follow.
   ========================================================================== */

const HLJS = 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/es';
const SOLIDITY = 'https://cdn.jsdelivr.net/npm/highlightjs-solidity@2.0.6/dist/solidity.min.js';

// Grammar file names on the CDN, keyed by the name we register.
const GRAMMARS = {
  rust: 'rust', python: 'python', javascript: 'javascript', typescript: 'typescript',
  go: 'go', bash: 'bash', json: 'json', yaml: 'yaml', ini: 'ini', c: 'c', cpp: 'cpp',
};
// Fence names people write → registered name. null means "show as plain text".
const ALIASES = {
  rs: 'rust', py: 'python', js: 'javascript', ts: 'typescript', golang: 'go',
  sh: 'bash', shell: 'bash', zsh: 'bash', console: 'bash', toml: 'ini',
  sol: 'solidity', yml: 'yaml', 'c++': 'cpp',
  text: null, txt: null, plaintext: null, plain: null, none: null, ascii: null, circom: null,
};
// Shown in the header bar.
const LABELS = {
  rust: 'Rust', python: 'Python', javascript: 'JavaScript', typescript: 'TypeScript',
  go: 'Go', bash: 'Shell', json: 'JSON', yaml: 'YAML', ini: 'TOML', c: 'C', cpp: 'C++',
  solidity: 'Solidity',
};
// Candidates for blocks with no language class. Solidity is deliberately not
// here: its grammar scores plain pseudocode highly, so it is used only when a
// block is labelled language-solidity.
const AUTO = ['rust', 'python', 'javascript', 'typescript', 'go', 'bash', 'json'];
const MIN_RELEVANCE = 8;

let hljsPromise = null;
const loaded = new Set();

function loadClassicScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src; s.crossOrigin = 'anonymous'; s.onload = resolve; s.onerror = reject;
    document.head.appendChild(s);
  });
}

async function getHljs(langs) {
  if (!hljsPromise) hljsPromise = import(`${HLJS}/core.min.js`).then((m) => m.default);
  const hljs = await hljsPromise;
  await Promise.all(langs.filter((l) => !loaded.has(l)).map(async (l) => {
    loaded.add(l);
    if (l === 'solidity') {
      // The Solidity grammar is a classic script that registers itself on window.hljs.
      window.hljs = hljs;
      await loadClassicScript(SOLIDITY);
    } else {
      const grammar = (await import(`${HLJS}/languages/${GRAMMARS[l]}.min.js`)).default;
      hljs.registerLanguage(l, grammar);
    }
  }));
  return hljs;
}

// Unmistakable Solidity, recognised without the (over-eager) grammar scorer.
const LOOKS_SOLIDITY = /\bpragma\s+solidity\b|^\s*(abstract\s+)?(contract|interface|library)\s+\w+(\s+is\s+[\w ,]+)?\s*\{|\bmapping\s*\(\s*\w+\s*=>/m;

function requestedLang(code) {
  const m = /\blanguage-([\w+#-]+)/.exec(code.className);
  if (!m) return LOOKS_SOLIDITY.test(code.textContent) ? 'solidity' : undefined; // undefined: auto-detect
  const raw = m[1].toLowerCase();
  if (raw in ALIASES) return ALIASES[raw];  // may be null (plain)
  return GRAMMARS[raw] || raw === 'solidity' ? raw : null;
}

function decorate(pre, code, lang) {
  const figure = document.createElement('figure');
  figure.className = 'code-block';
  const bar = document.createElement('figcaption');
  bar.className = 'code-bar';
  const label = document.createElement('span');
  label.className = 'code-lang';
  label.textContent = lang ? LABELS[lang] || lang : 'Text';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'code-copy';
  btn.textContent = 'Copy';
  btn.setAttribute('aria-label', `Copy ${label.textContent} code`);
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      btn.textContent = 'Copied';
    } catch {
      // Clipboard blocked: select the code so the reader can copy it by hand.
      btn.textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? 'Press ⌘C' : 'Press Ctrl+C';
      const range = document.createRange(); range.selectNodeContents(code);
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
    }
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn.textContent = 'Copy'; }, 1600);
  });
  bar.append(label, btn);
  pre.replaceWith(figure);
  figure.append(bar, pre);
  // Keyboard users can scroll wide code with the arrow keys.
  pre.tabIndex = 0;
}

export async function enhanceCode(root = document) {
  const blocks = [...root.querySelectorAll('.post-body pre > code')]
    .filter((c) => !c.closest('.code-block'));
  if (!blocks.length) return;

  const plan = blocks.map((code) => ({ code, lang: requestedLang(code) }));
  const needs = new Set();
  for (const p of plan) {
    if (p.lang) needs.add(p.lang);
    if (p.lang === undefined) AUTO.forEach((l) => needs.add(l));
  }

  let hljs = null;
  if (needs.size) {
    try { hljs = await getHljs([...needs]); }
    catch (e) { console.warn('Syntax highlighting unavailable:', e); }
  }

  for (const p of plan) {
    let lang = p.lang;
    if (hljs && lang === undefined) {
      const guess = hljs.highlightAuto(p.code.textContent, AUTO.filter((l) => hljs.getLanguage(l)));
      lang = guess.relevance >= MIN_RELEVANCE ? guess.language : null;
    }
    if (hljs && lang && hljs.getLanguage(lang)) {
      p.code.innerHTML = hljs.highlight(p.code.textContent, { language: lang, ignoreIllegals: true }).value;
      p.code.classList.add('hljs');
    } else {
      lang = null;
    }
    decorate(p.code.parentElement, p.code, lang);
  }
}
