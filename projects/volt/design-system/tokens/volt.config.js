(function () {
  // 伏特 Volt · 电动汽车充电
  // 深蓝黑 + 亮青单主题（与 Aurum 的黄绿、Pulse 的玻璃蓝区分）。
  // 车线框、SOC 环、曲线、地图都走 SVG / CSS，收在 volt-theme.css 与 vt-shell.js。
  var D = {
    canvas: '#050A14',
    surface: '#0A1220',
    soft: '#0F1B2D',
    line: '#17293F',
    ink: '#E8F4FF',
    muted: '#8FA6C4',
    faint: '#5A718E',
    field: '#061020'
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
          primary: '#2FE6FF',
          'primary-deep': '#12B8D8',
          volt: '#3DFFA8',
          indigo: '#6E8CFF',
          amber: '#FFB84D',
          danger: '#FF5E7A'
        },
        borderRadius: {
          card: '20px',
          pill: '999px',
          field: '14px'
        },
        boxShadow: {
          card: '0 2px 14px rgba(0, 0, 0, 0.45)',
          float: '0 20px 50px rgba(0, 0, 0, 0.62)',
          phone: '0 50px 110px rgba(0, 0, 0, 0.75)',
          volt: '0 0 0 1px rgba(47, 230, 255, 0.26), 0 14px 34px rgba(47, 230, 255, 0.16)'
        },
        fontFamily: {
          sans: ['-apple-system', 'Segoe UI', 'Microsoft YaHei UI', 'sans-serif'],
          num: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace']
        }
      }
    },
    shortcuts: {
      'vt-app': 'flex min-h-dvh w-full items-center justify-center bg-canvas font-sans text-ink antialiased',
      'vt-phone': 'relative flex h-[844px] w-[390px] flex-col overflow-hidden rounded-[44px] bg-canvas',
      'vt-status': 'flex h-11 shrink-0 items-center justify-between px-7 pt-1 text-xs font-semibold text-ink',
      'vt-screen': 'min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 pb-28',
      'vt-top': 'flex items-center justify-between gap-3 pt-1',
      'vt-eyebrow': 'text-[10px] font-semibold uppercase tracking-[0.2em] text-faint',
      'vt-title': 'text-[25px] font-semibold leading-tight tracking-tight',
      'vt-section': 'mt-7 flex items-end justify-between gap-3',
      'vt-section-title': 'text-[15px] font-semibold tracking-tight',
      'vt-section-link': 'text-[11px] text-muted transition-colors active:text-primary',
      'vt-icon-btn': 'inline-flex size-10 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors active:text-primary',
      'vt-card': 'rounded-card border border-line bg-surface p-4',
      'vt-chip': 'inline-flex shrink-0 items-center gap-1.5 rounded-pill px-3 py-1.5 text-[11px] font-medium transition-colors',
      'vt-chip-on': 'bg-primary text-canvas',
      'vt-chip-off': 'border border-line bg-surface text-muted',
      'vt-btn': 'inline-flex items-center justify-center gap-2 rounded-field bg-primary px-4 py-3.5 text-sm font-bold text-canvas transition-transform active:scale-[0.98]',
      'vt-btn-ghost': 'inline-flex items-center justify-center gap-2 rounded-field border border-line bg-surface px-4 py-3.5 text-xs font-medium text-ink transition-colors active:bg-surface-soft',
      'vt-field': 'w-full rounded-field border border-line bg-field px-4 py-3 text-sm text-ink outline-none placeholder:text-faint focus:border-primary/60',
      'vt-row': 'flex items-center gap-3 border-t border-line py-3.5',
      'vt-avatar': 'inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/12 text-[11px] font-bold text-primary',
      'vt-tab': 'flex flex-1 flex-col items-center gap-1 pt-1 text-[10px] text-faint transition-colors',
      'vt-tab-active': 'text-primary',
      'vt-tab-icon': 'text-[21px]'
    }
  };
})();
