(function () {
  // Lilac 丁香 · 学习分析与专注管理 App
  // 淡薰衣草画布 + 紫罗兰主色 + 黄绿荧光提亮。浅色主题，语义色需配 -deep 版本用于文字。
  var C = {
    canvas: '#F7F5FF',
    surface: '#FFFFFF',
    soft: '#EFEAFF',
    line: '#E3DDF7',
    field: '#F9F6FF'
  };

  window.JQUAN_CONFIG = {
    theme: {
      extend: {
        colors: {
          canvas: C.canvas,
          surface: C.surface,
          soft: C.soft,
          line: C.line,
          field: C.field,
          ink: '#1A1433',
          'ink-soft': '#2A2150',
          muted: '#6A628F',
          faint: '#A29ABF',
          primary: '#6C4CF1',
          'primary-soft': '#E9E2FF',
          'primary-deep': '#4523C9',
          lime: '#DDF06A',
          'lime-deep': '#6E7A12',
          mint: '#2BB79A',
          'mint-deep': '#137A66',
          sky: '#4C8DF6',
          'sky-deep': '#2C5FA8',
          amber: '#F0A83C',
          'amber-deep': '#8A5A0C',
          coral: '#F0607E',
          'coral-deep': '#A83652',
          violet: '#A78BFA',
          'violet-deep': '#6A4BD0'
        },
        borderRadius: {
          card: '24px',
          field: '16px',
          pill: '999px',
          key: '20px'
        },
        boxShadow: {
          card: '0 1px 0 rgba(255, 255, 255, 0.9) inset, 0 8px 20px rgba(26, 20, 51, 0.05)',
          float: '0 18px 40px rgba(26, 20, 51, 0.16)',
          phone: '0 44px 96px rgba(26, 20, 51, 0.2)',
          violet: '0 10px 24px rgba(108, 76, 241, 0.26)',
          lime: '0 10px 22px rgba(184, 206, 60, 0.34)'
        },
        fontFamily: {
          sans: ['-apple-system', 'Segoe UI', 'Microsoft YaHei UI', 'sans-serif'],
          num: ['Segoe UI', '-apple-system', 'Microsoft YaHei UI', 'sans-serif']
        }
      }
    },
    shortcuts: {
      'li-app': 'flex min-h-dvh w-full items-center justify-center bg-canvas font-sans text-ink antialiased',
      'li-phone': 'relative flex h-[844px] w-[390px] flex-col overflow-hidden rounded-[44px] bg-canvas',
      'li-status': 'flex h-11 shrink-0 items-center justify-between px-7 pt-1 text-xs font-semibold text-ink',
      'li-screen': 'min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 pb-36',
      'li-top': 'flex items-center justify-between gap-3 pt-1',
      'li-eyebrow': 'text-[10px] font-semibold uppercase tracking-[0.18em] text-faint',
      'li-title': 'text-[26px] font-semibold leading-tight tracking-tight text-ink',
      'li-section': 'mt-6 flex items-end justify-between gap-3',
      'li-section-title': 'text-[15px] font-semibold tracking-tight text-ink',
      'li-section-link': 'text-[11px] font-semibold text-muted transition-colors active:text-primary',
      'li-icon-btn': 'inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-[17px] text-ink-soft shadow-card transition-colors active:text-primary',
      'li-card': 'rounded-card border border-line bg-surface p-4 shadow-card',
      'li-chip': 'inline-flex shrink-0 items-center gap-1.5 rounded-pill border border-line bg-surface px-3.5 py-2 text-[11px] font-semibold text-muted transition-colors',
      'li-btn': 'inline-flex items-center justify-center gap-2 rounded-field bg-primary px-4 py-3.5 text-sm font-semibold text-white shadow-violet transition-transform active:scale-[0.98]',
      'li-btn-lime': 'inline-flex items-center justify-center gap-2 rounded-field bg-lime px-4 py-3.5 text-sm font-bold text-ink shadow-lime transition-transform active:scale-[0.98]',
      'li-btn-ghost': 'inline-flex items-center justify-center gap-2 rounded-field border border-line bg-surface px-4 py-3.5 text-xs font-semibold text-ink shadow-card transition-colors active:bg-soft',
      'li-field': 'w-full rounded-field border border-line bg-field px-4 py-3 text-sm text-ink outline-none placeholder:text-faint focus:border-primary',
      'li-row': 'flex w-full items-center gap-3 border-t border-line py-3.5 text-left first:border-t-0',
      'li-avatar': 'inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[12px] font-bold text-primary',
      'li-tab': 'flex flex-1 flex-col items-center gap-1 pt-1 text-[10px] font-semibold text-faint transition-colors',
      'li-tab-active': 'text-primary',
      'li-tab-icon': 'text-[21px]',
      'li-num': 'tabular-nums'
    }
  };
})();
