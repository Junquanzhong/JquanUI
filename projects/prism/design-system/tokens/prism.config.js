(function () {
  // Prism 棱镜 · 数字银行
  // 浅紫白底 + 紫蓝渐变。
  // 收支环、分配环、月度柱全部走 SVG 或 conic-gradient。
  var D = {
    canvas: '#F5F3FE',
    surface: '#FFFFFF',
    soft: '#EFEBFF',
    line: '#E8E4F7',
    ink: '#1A1440',
    muted: '#6A6396',
    faint: '#9C96BE',
    field: '#F7F5FE'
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
          primary: '#6B5BF0',
          'primary-soft': '#EFE9FF',
          sky: '#6FC8FF',
          mint: '#22C79B',
          coral: '#FF7A6B',
          amber: '#FFC05B',
          violet: '#A78BFA'
        },
        borderRadius: {
          card: '22px',
          pill: '999px',
          field: '16px'
        },
        boxShadow: {
          card: '0 1px 2px rgba(28, 20, 60, 0.04), 0 8px 24px rgba(28, 20, 60, 0.06)',
          float: '0 16px 44px rgba(28, 20, 60, 0.12)',
          phone: '0 40px 90px rgba(28, 20, 60, 0.22)',
          blue: '0 10px 24px rgba(107, 91, 240, 0.28)'
        },
        fontFamily: {
          sans: ['-apple-system', 'Segoe UI', 'Microsoft YaHei UI', 'sans-serif'],
          num: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace']
        }
      }
    },
    shortcuts: {
      'pr-app': 'flex min-h-dvh w-full items-center justify-center bg-canvas font-sans text-ink antialiased',
      'pr-phone': 'relative flex h-[844px] w-[390px] flex-col overflow-hidden rounded-[44px] bg-canvas',
      'pr-status': 'flex h-11 shrink-0 items-center justify-between px-7 pt-1 text-xs font-semibold text-ink',
      'pr-screen': 'min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 pb-36',
      'pr-top': 'flex items-center justify-between gap-3 pt-1',
      'pr-eyebrow': 'text-[10px] font-semibold uppercase tracking-[0.18em] text-faint',
      'pr-title': 'text-[24px] font-semibold leading-tight tracking-tight text-ink',
      'pr-section': 'mt-6 flex items-end justify-between gap-3',
      'pr-section-title': 'text-[15px] font-semibold tracking-tight',
      'pr-section-link': 'text-[11px] font-medium text-muted transition-colors active:text-primary',
      'pr-icon-btn': 'inline-flex size-10 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors active:text-primary',
      'pr-card': 'rounded-card border border-line bg-surface p-4 shadow-card',
      'pr-chip': 'inline-flex shrink-0 items-center gap-1.5 rounded-pill px-3 py-1.5 text-[11px] font-medium transition-colors',
      'pr-chip-on': 'bg-primary text-white shadow-blue',
      'pr-chip-off': 'border border-line bg-surface text-muted',
      'pr-btn': 'inline-flex items-center justify-center gap-2 rounded-field bg-primary px-4 py-3.5 text-sm font-semibold text-white shadow-blue transition-transform active:scale-[0.98]',
      'pr-btn-ghost': 'inline-flex items-center justify-center gap-2 rounded-field border border-line bg-surface px-4 py-3.5 text-xs font-semibold text-ink transition-colors active:bg-soft',
      'pr-field': 'w-full rounded-field border border-line bg-field px-4 py-3 text-sm text-ink outline-none placeholder:text-faint focus:border-primary/60',
      'pr-row': 'flex items-center gap-3 border-t border-line py-3.5 first:border-t-0',
      'pr-avatar': 'inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[12px] font-bold text-primary',
      'pr-tab': 'flex flex-1 flex-col items-center gap-1 pt-1 text-[10px] font-medium text-faint transition-colors',
      'pr-tab-active': 'text-primary',
      'pr-tab-icon': 'text-[21px]'
    }
  };
})();
