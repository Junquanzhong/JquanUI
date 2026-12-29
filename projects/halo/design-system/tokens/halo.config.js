(function () {
  // 衡光 Halo · 卡路里与营养
  // 浅色雾蓝白 + 蓝色渐变，与前面几个深色 App 形成对照。
  // 三层营养弧环、大卡路里环、雷达图、体重曲线全部走 SVG。
  var D = {
    canvas: '#F2F6FC',
    surface: '#FFFFFF',
    soft: '#EAF1FB',
    line: '#E3EAF6',
    ink: '#0F2137',
    muted: '#5C7290',
    faint: '#93A6BE',
    field: '#F5F8FE'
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
          'primary-soft': '#E8EFFF',
          sky: '#3FC0FF',
          mint: '#20C9A0',
          coral: '#FF8A5B',
          amber: '#FFB020',
          violet: '#7C6BFF'
        },
        borderRadius: {
          card: '22px',
          pill: '999px',
          field: '16px'
        },
        boxShadow: {
          card: '0 1px 2px rgba(15, 33, 55, 0.04), 0 8px 24px rgba(15, 33, 55, 0.06)',
          float: '0 16px 44px rgba(15, 33, 55, 0.12)',
          phone: '0 40px 90px rgba(15, 33, 55, 0.22)',
          blue: '0 10px 24px rgba(47, 107, 255, 0.28)'
        },
        fontFamily: {
          sans: ['-apple-system', 'Segoe UI', 'Microsoft YaHei UI', 'sans-serif'],
          num: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace']
        }
      }
    },
    shortcuts: {
      'ha-app': 'flex min-h-dvh w-full items-center justify-center bg-canvas font-sans text-ink antialiased',
      'ha-phone': 'relative flex h-[844px] w-[390px] flex-col overflow-hidden rounded-[44px] bg-canvas',
      'ha-status': 'flex h-11 shrink-0 items-center justify-between px-7 pt-1 text-xs font-semibold text-ink',
      'ha-screen': 'min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 pb-28',
      'ha-top': 'flex items-center justify-between gap-3 pt-1',
      'ha-eyebrow': 'text-[10px] font-semibold uppercase tracking-[0.18em] text-faint',
      'ha-title': 'text-[24px] font-semibold leading-tight tracking-tight text-ink',
      'ha-section': 'mt-6 flex items-end justify-between gap-3',
      'ha-section-title': 'text-[15px] font-semibold tracking-tight',
      'ha-section-link': 'text-[11px] font-medium text-muted transition-colors active:text-primary',
      'ha-icon-btn': 'inline-flex size-10 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors active:text-primary',
      'ha-card': 'rounded-card border border-line bg-surface p-4 shadow-card',
      'ha-chip': 'inline-flex shrink-0 items-center gap-1.5 rounded-pill px-3 py-1.5 text-[11px] font-medium transition-colors',
      'ha-chip-on': 'bg-primary text-white shadow-blue',
      'ha-chip-off': 'border border-line bg-surface text-muted',
      'ha-btn': 'inline-flex items-center justify-center gap-2 rounded-field bg-primary px-4 py-3.5 text-sm font-semibold text-white shadow-blue transition-transform active:scale-[0.98]',
      'ha-btn-ghost': 'inline-flex items-center justify-center gap-2 rounded-field border border-line bg-surface px-4 py-3.5 text-xs font-semibold text-ink transition-colors active:bg-soft',
      'ha-field': 'w-full rounded-field border border-line bg-field px-4 py-3 text-sm text-ink outline-none placeholder:text-faint focus:border-primary/60',
      'ha-row': 'flex items-center gap-3 border-t border-line py-3.5 first:border-t-0',
      'ha-avatar': 'inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[12px] font-bold text-primary',
      'ha-tab': 'flex flex-1 flex-col items-center gap-1 pt-1 text-[10px] font-medium text-faint transition-colors',
      'ha-tab-active': 'text-primary',
      'ha-tab-icon': 'text-[21px]'
    }
  };
})();
