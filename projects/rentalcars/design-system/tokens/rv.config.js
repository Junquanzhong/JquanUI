(function () {
  // Rove 漫行 · 租车 App
  // 近黑底 + 电蓝光。车型图用影棚渲染图，卡片靠内描边与蓝光分层。
  var D = {
    canvas: '#07080B',
    surface: '#101319',
    soft: '#161A22',
    line: '#232836',
    ink: '#F2F4F9',
    muted: '#9BA3B6',
    faint: '#5F6779',
    field: '#14171E'
  };

  window.JQUAN_CONFIG = {
    theme: {
      extend: {
        colors: {
          canvas: D.canvas,
          surface: D.surface,
          soft: D.soft,
          line: D.line,
          ink: D.ink,
          muted: D.muted,
          faint: D.faint,
          field: D.field,
          primary: '#2F6BFF',
          'primary-soft': '#12233F',
          sky: '#7FD4FF',
          mint: '#2BD9A8',
          coral: '#FF6B5B',
          amber: '#FFB84D'
        },
        borderRadius: {
          card: '22px',
          pill: '999px',
          field: '16px'
        },
        boxShadow: {
          card: '0 1px 0 rgba(255, 255, 255, 0.04) inset, 0 14px 34px rgba(0, 0, 0, 0.42)',
          float: '0 18px 44px rgba(0, 0, 0, 0.55)',
          phone: '0 50px 110px rgba(0, 0, 0, 0.75)',
          blue: '0 12px 28px rgba(47, 107, 255, 0.38)'
        },
        fontFamily: {
          sans: ['-apple-system', 'Segoe UI', 'Microsoft YaHei UI', 'sans-serif'],
          num: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace']
        }
      }
    },
    shortcuts: {
      'rv-app': 'flex min-h-dvh w-full items-center justify-center bg-canvas font-sans text-ink antialiased',
      'rv-phone': 'relative flex h-[844px] w-[390px] flex-col overflow-hidden rounded-[44px] bg-canvas',
      'rv-status': 'flex h-11 shrink-0 items-center justify-between px-7 pt-1 text-xs font-semibold text-ink',
      'rv-screen': 'min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 pb-36',
      'rv-top': 'flex items-center justify-between gap-3 pt-1',
      'rv-eyebrow': 'text-[10px] font-semibold uppercase tracking-[0.18em] text-faint',
      'rv-title': 'text-[24px] font-semibold leading-tight tracking-tight text-ink',
      'rv-section': 'mt-6 flex items-end justify-between gap-3',
      'rv-section-title': 'text-[15px] font-semibold tracking-tight',
      'rv-section-link': 'text-[11px] font-medium text-muted transition-colors active:text-primary',
      'rv-icon-btn': 'inline-flex size-10 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors active:text-primary',
      'rv-card': 'rounded-card border border-line bg-surface p-4 shadow-card',
      'rv-chip': 'inline-flex shrink-0 items-center gap-1.5 rounded-pill px-3 py-1.5 text-[11px] font-medium transition-colors',
      'rv-chip-on': 'bg-primary text-white shadow-blue',
      'rv-chip-off': 'border border-line bg-surface text-muted',
      'rv-btn': 'inline-flex items-center justify-center gap-2 rounded-field bg-primary px-4 py-3.5 text-sm font-semibold text-white shadow-blue transition-transform active:scale-[0.98]',
      'rv-btn-ghost': 'inline-flex items-center justify-center gap-2 rounded-field border border-line bg-surface px-4 py-3.5 text-xs font-semibold text-ink transition-colors active:bg-soft',
      'rv-field': 'w-full rounded-field border border-line bg-field px-4 py-3 text-sm text-ink outline-none placeholder:text-faint focus:border-primary/60',
      'rv-row': 'flex items-center gap-3 border-t border-line py-3.5 first:border-t-0',
      'rv-avatar': 'inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[12px] font-bold text-primary',
      'rv-tab': 'flex flex-1 flex-col items-center gap-1 pt-1 text-[10px] font-medium text-faint transition-colors',
      'rv-tab-active': 'text-primary',
      'rv-tab-icon': 'text-[21px]'
    }
  };
})();
