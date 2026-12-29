(function () {
  // Pulse AI · 玻璃拟态 AI 助手
  // 深色单主题（不做多主题：与 Lumen 的角色区分），
  // 半透明面板统一走 lumen-theme.css 里的 .pl-glass，
  // 因此这里只放实色 token，页面里可以放心用 bg-primary/12 这类透明度修饰。
  var D = {
    canvas: '#060A12',
    surface: '#0C1421',
    soft: '#111C2C',
    line: '#1E2C42',
    ink: '#EAF2FF',
    muted: '#9FB0CC',
    faint: '#6B7E9C',
    field: '#0A121E'
  };

  window.JQUAN_CONFIG = {
    theme: {
      extend: {
        colors: {
          canvas: D.canvas,
          surface: D.surface,
          'surface-soft': D.soft,
          line: D.line,
          ink: D.ink,
          muted: D.muted,
          faint: D.faint,
          field: D.field,
          primary: '#4C9CFF',
          'primary-deep': '#2F7BE8',
          cyan: '#35D6E8',
          violet: '#8B5CFF',
          mint: '#6EE7B7',
          amber: '#FFC24B',
          danger: '#FF6B6B'
        },
        borderRadius: {
          card: '20px',
          pill: '999px',
          field: '14px'
        },
        boxShadow: {
          card: '0 2px 14px rgba(0, 0, 0, 0.35)',
          float: '0 20px 50px rgba(0, 0, 0, 0.5)',
          phone: '0 50px 110px rgba(0, 0, 0, 0.65)'
        },
        fontFamily: {
          sans: ['-apple-system', 'Segoe UI', 'Microsoft YaHei UI', 'sans-serif']
        }
      }
    },
    shortcuts: {
      'pl-app': 'flex min-h-dvh w-full items-center justify-center bg-canvas font-sans text-ink antialiased',
      'pl-phone': 'relative flex h-[844px] w-[390px] flex-col overflow-hidden rounded-[44px] bg-canvas',
      'pl-status': 'flex h-11 shrink-0 items-center justify-between px-7 pt-1 text-xs font-semibold text-ink',
      'pl-screen': 'min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 pb-24',
      'pl-top': 'flex items-center justify-between gap-3 pt-1',
      'pl-eyebrow': 'text-[11px] font-medium uppercase tracking-[0.18em] text-faint',
      'pl-title': 'text-[26px] font-semibold leading-tight tracking-tight',
      'pl-section': 'mt-7 flex items-end justify-between gap-3',
      'pl-section-title': 'text-[16px] font-semibold tracking-tight',
      'pl-section-link': 'text-[11px] text-muted transition-colors active:text-primary',
      'pl-icon-btn': 'inline-flex size-10 items-center justify-center rounded-full border border-line bg-surface/80 text-muted transition-colors active:text-ink',
      'pl-card': 'rounded-card border border-line bg-surface/70 p-4',
      'pl-chip': 'inline-flex shrink-0 items-center gap-1 rounded-pill px-3 py-1.5 text-[11px] font-medium',
      'pl-chip-on': 'bg-primary text-white',
      'pl-chip-off': 'border border-line bg-surface/60 text-muted',
      'pl-btn': 'inline-flex w-full items-center justify-center gap-2 rounded-field bg-primary px-4 py-3.5 text-sm font-semibold text-white transition-transform active:scale-[0.98]',
      'pl-btn-ghost': 'inline-flex items-center justify-center gap-2 rounded-field border border-line bg-surface/60 px-4 py-2.5 text-xs font-medium text-ink transition-colors active:bg-surface-soft',
      'pl-field': 'w-full rounded-field border border-line bg-field px-4 py-3 text-sm text-ink outline-none placeholder:text-faint focus:border-primary',
      'pl-row': 'flex items-center gap-3 border-t border-line py-3.5',
      'pl-avatar': 'inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary',
      'pl-tabbar': 'relative z-20 flex shrink-0 items-stretch justify-between border-t border-line bg-surface/85 px-3 pt-2',
      'pl-tab': 'flex flex-1 flex-col items-center gap-1 pb-2 pt-1 text-[10px] text-faint transition-colors',
      'pl-tab-active': 'text-primary',
      'pl-tab-icon': 'text-[22px]'
    }
  };
})();
