(function () {
  // Lumen 浮光 · 音乐播放器
  // 主题三套（aurora / tide / ember）由 CSS 变量驱动，这里只引用变量，
  // 因此不要写 bg-primary/12 这类透明度修饰（var 颜色算不出 alpha），
  // 带透明度的色块统一收在 lumen-theme.css 的 .lp-tint-* 里。
  var D = {
    canvas: '#0B0910',
    surface: '#171221',
    soft: '#201A2C',
    line: '#2E2440',
    ink: '#F4F0FF',
    muted: '#A99FC4',
    faint: '#776C93',
    field: '#120E1A'
  };

  window.JQUAN_CONFIG = {
    theme: {
      extend: {
        colors: {
          canvas: 'var(--lp-canvas)',
          surface: 'var(--lp-surface)',
          'surface-soft': 'var(--lp-soft)',
          line: 'var(--lp-line)',
          ink: 'var(--lp-ink)',
          muted: 'var(--lp-muted)',
          faint: 'var(--lp-faint)',
          primary: 'var(--lp-primary)',
          'primary-deep': 'var(--lp-primary-deep)',
          accent: 'var(--lp-accent)',
          cyan: 'var(--lp-cyan)',
          amber: 'var(--lp-amber)',
          danger: 'var(--lp-danger)'
        },
        borderRadius: {
          card: '20px',
          pill: '999px',
          field: '14px'
        },
        boxShadow: {
          card: '0 2px 12px rgba(0, 0, 0, 0.28)',
          float: '0 18px 44px rgba(0, 0, 0, 0.45)',
          phone: '0 50px 110px rgba(0, 0, 0, 0.6)'
        },
        fontFamily: {
          sans: ['-apple-system', 'Segoe UI', 'Microsoft YaHei UI', 'sans-serif']
        }
      }
    },
    shortcuts: {
      'lp-app': 'flex min-h-dvh w-full items-center justify-center bg-canvas font-sans text-ink antialiased',
      'lp-phone': 'relative flex h-[844px] w-[390px] flex-col overflow-hidden rounded-[44px] bg-canvas',
      'lp-status': 'flex h-11 shrink-0 items-center justify-between px-7 pt-1 text-xs font-semibold text-ink',
      'lp-screen': 'min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 pb-6',
      'lp-top': 'flex items-center justify-between gap-3 pt-1',
      'lp-eyebrow': 'text-[11px] font-medium uppercase tracking-[0.18em] text-faint',
      'lp-title': 'text-[26px] font-semibold leading-tight tracking-tight',
      'lp-section': 'mt-7 flex items-end justify-between gap-3',
      'lp-section-title': 'text-[17px] font-semibold tracking-tight',
      'lp-section-link': 'text-[11px] text-muted transition-colors active:text-primary',
      'lp-icon-btn': 'inline-flex size-10 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors active:text-ink',
      'lp-card': 'rounded-card bg-surface p-4 shadow-card',
      'lp-chip': 'inline-flex shrink-0 items-center gap-1 rounded-pill px-3 py-1.5 text-[11px] font-medium',
      'lp-chip-on': 'bg-primary text-white',
      'lp-chip-off': 'border border-line bg-surface text-muted',
      'lp-btn': 'inline-flex w-full items-center justify-center gap-2 rounded-field bg-primary px-4 py-3.5 text-sm font-semibold text-white transition-transform active:scale-[0.98]',
      'lp-btn-soft': 'inline-flex items-center justify-center gap-2 rounded-field border border-line bg-surface px-4 py-2.5 text-xs font-medium text-ink transition-colors active:bg-surface-soft',
      'lp-field': 'w-full rounded-field border border-line bg-field px-4 py-3 text-sm text-ink outline-none placeholder:text-faint focus:border-primary',
      'lp-label': 'mb-2 block text-xs font-medium text-muted',
      'lp-row': 'flex items-center gap-3 border-t border-line py-3',
      'lp-avatar': 'inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-soft text-xs font-semibold text-primary',
      'lp-tabbar': 'relative z-20 flex shrink-0 items-stretch justify-between border-t border-line bg-surface px-3 pt-2',
      'lp-tab': 'flex flex-1 flex-col items-center gap-1 pb-2 pt-1 text-[10px] text-faint transition-colors',
      'lp-tab-active': 'text-primary',
      'lp-tab-icon': 'text-[22px]'
    }
  };
})();
