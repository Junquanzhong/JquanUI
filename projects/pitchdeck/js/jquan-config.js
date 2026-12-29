/**
 * JquanUI runtime config — must load BEFORE the core engine.
 * Brand tokens are exposed as atomic utilities: text-brand / bg-brand / text-ink / text-muted / bg-mist / border-line.
 */
document.documentElement.classList.add('js');

window.JQUAN_CONFIG = {
  theme: {
    colors: {
      brand: '#2b46ff',
      'brand-deep': '#1b2fd1',
      ink: '#0a0d1a',
      muted: '#6a7086',
      mist: '#f2f3f7',
      line: '#e6e8ef'
    }
  },
  // Components resolve from the same unpkg build as the core engine.
  componentLoader: {
    timeout: 20000
  }
};
