/* ============================================================================
   theme.js — apply a saved light/dark choice before first paint.
   Load it as a plain (blocking) <script> in <head>, before the stylesheets,
   so a visitor who picked a theme never sees the other one flash.

   No saved choice → no data-theme attribute → tokens.css follows the OS
   via prefers-color-scheme. The header toggle (layout.js) writes the choice.
   ========================================================================== */
(function () {
  try {
    var t = localStorage.getItem('theme');
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
  } catch (e) { /* storage blocked: just follow the OS */ }
})();
