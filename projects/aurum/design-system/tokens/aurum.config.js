(function () {
  // 曜金 Aurum · 加密资产钱包
  // 纯黑 + 荧光黄绿单主题（与 Lumen 的渐变、Pulse 的玻璃蓝区分得很开）。
  // 复杂材质（金属币、资产环、K 线、二维码）都在 aurum-theme.css 与 au-shell.js，
  // 这里只放实色 token，页面里用 bg-primary/12 这类透明度修饰即可。
  var D = {
    canvas: '#05060A',
    surface: '#0B0D12',
    soft: '#12151C',
    line: '#1C2028',
    ink: '#F2F5EC',
    muted: '#9AA08F',
    faint: '#63695A',
    field: '#0E1015'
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
          primary: '#D8FF3E',
          'primary-deep': '#B6E22A',
          lime: '#7CF7C4',
          violet: '#A78BFA',
          up: '#4ADE80',
          down: '#FF6B5E',
          warn: '#FFC24B'
        },
        borderRadius: {
          card: '20px',
          pill: '999px',
          field: '14px'
        },
        boxShadow: {
          card: '0 2px 14px rgba(0, 0, 0, 0.4)',
          float: '0 20px 50px rgba(0, 0, 0, 0.6)',
          phone: '0 50px 110px rgba(0, 0, 0, 0.72)',
          lime: '0 0 0 1px rgba(216, 255, 62, 0.28), 0 14px 34px rgba(216, 255, 62, 0.16)'
        },
        fontFamily: {
          sans: ['-apple-system', 'Segoe UI', 'Microsoft YaHei UI', 'sans-serif'],
          num: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace']
        }
      }
    },
    shortcuts: {
      'au-app': 'flex min-h-dvh w-full items-center justify-center bg-canvas font-sans text-ink antialiased',
      'au-phone': 'relative flex h-[844px] w-[390px] flex-col overflow-hidden rounded-[44px] bg-canvas',
      'au-status': 'flex h-11 shrink-0 items-center justify-between px-7 pt-1 text-xs font-semibold text-ink',
      'au-screen': 'min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 pb-28',
      'au-top': 'flex items-center justify-between gap-3 pt-1',
      'au-eyebrow': 'text-[10px] font-semibold uppercase tracking-[0.2em] text-faint',
      'au-title': 'text-[26px] font-semibold leading-tight tracking-tight',
      'au-section': 'mt-7 flex items-end justify-between gap-3',
      'au-section-title': 'text-[15px] font-semibold tracking-tight',
      'au-section-link': 'text-[11px] text-muted transition-colors active:text-primary',
      'au-icon-btn': 'inline-flex size-10 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors active:text-primary',
      'au-card': 'rounded-card border border-line bg-surface p-4',
      'au-chip': 'inline-flex shrink-0 items-center gap-1.5 rounded-pill px-3 py-1.5 text-[11px] font-medium transition-colors',
      'au-chip-on': 'bg-primary text-canvas',
      'au-chip-off': 'border border-line bg-surface text-muted',
      'au-btn': 'inline-flex w-full items-center justify-center gap-2 rounded-field bg-primary px-4 py-3.5 text-sm font-bold text-canvas transition-transform active:scale-[0.98]',
      'au-btn-ghost': 'inline-flex items-center justify-center gap-2 rounded-field border border-line bg-surface px-4 py-2.5 text-xs font-medium text-ink transition-colors active:bg-surface-soft',
      'au-field': 'w-full rounded-field border border-line bg-field px-4 py-3 text-sm text-ink outline-none placeholder:text-faint focus:border-primary/60',
      'au-row': 'flex items-center gap-3 border-t border-line py-3.5 first:border-t-0',
      'au-avatar': 'inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/12 text-[11px] font-bold text-primary',
      'au-tab': 'flex flex-1 flex-col items-center gap-1 pt-1 text-[10px] text-faint transition-colors',
      'au-tab-active': 'text-primary',
      'au-tab-icon': 'text-[21px]'
    }
  };
})();
