/**
 * Rana Raga Miyasiya - Theme Controller
 * Defaults to Dark Mode out of the box across all pages.
 */

(function(global) {
  'use strict';

  function getTheme() {
    return localStorage.getItem('rrm_theme') || 'dark';
  }

  function applyTheme(theme) {
    const t = theme === 'light' ? 'light' : 'dark';
    if (t === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    localStorage.setItem('rrm_theme', t);
    updateThemeToggleIcons(t);
    return t;
  }

  function toggleTheme() {
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    return applyTheme(next);
  }

  function updateThemeToggleIcons(theme) {
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      if (theme === 'dark') {
        btn.title = 'Switch to Light Mode';
        btn.innerHTML = `<svg class="icon icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;
      } else {
        btn.title = 'Switch to Dark Mode';
        btn.innerHTML = `<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;
      }
    });
  }

  // Apply immediately on script execution to prevent flash
  applyTheme(getTheme());

  document.addEventListener('DOMContentLoaded', () => {
    updateThemeToggleIcons(getTheme());
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.addEventListener('click', toggleTheme);
    });
  });

  global.RRM = global.RRM || {};
  global.RRM.theme = { getTheme, applyTheme, toggleTheme };
})(typeof window !== 'undefined' ? window : globalThis);
