(function () {
  // Stride 步野 · 运动健身 App
  // 浅青底 + 深青主色 + 青柠荧光点缀。浅色主题，语义色需配 -deep 版本用于文字。
  var C = {
    canvas: '#F1F7F5',
    surface: '#FFFFFF',
    soft: '#E9F3F0',
    line: '#D9E7E3',
    field: '#F5FAF9'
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
          ink: '#0B2320',
          'ink-soft': '#16302C',
          muted: '#587470',
          faint: '#93A7A2',
          primary: '#0E7C6B',
          'primary-soft': '#DCF1EC',
          'primary-deep': '#0A5B4E',
          lime: '#CBF25B',
          'lime-deep': '#5B7A08',
          mint: '#17B890',
          'mint-deep': '#0B7A5C',
          sky: '#3A8FD9',
          'sky-deep': '#1F5F97',
          amber: '#E8A02C',
          'amber-deep': '#8E5D0A',
          coral: '#E4573D',
          'coral-deep': '#A6301C',
          violet: '#6C5CE0',
          'violet-deep': '#4633B8'
        },
        borderRadius: {
          card: '24px',
          field: '16px',
          pill: '999px',
          key: '20px'
        },
        boxShadow: {
          card: '0 1px 0 rgba(255, 255, 255, 0.9) inset, 0 10px 24px rgba(11, 35, 32, 0.06)',
          float: '0 18px 40px rgba(11, 35, 32, 0.14)',
          phone: '0 44px 96px rgba(11, 35, 32, 0.22)',
          teal: '0 10px 24px rgba(14, 124, 107, 0.26)',
          lime: '0 10px 22px rgba(155, 200, 32, 0.34)'
        },
        fontFamily: {
          sans: ['-apple-system', 'Segoe UI', 'Microsoft YaHei UI', 'sans-serif'],
          num: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace']
        }
      }
    },
    shortcuts: {
      'sd-app': 'flex min-h-dvh w-full items-center justify-center bg-canvas font-sans text-ink antialiased',
      'sd-phone': 'relative flex h-[844px] w-[390px] flex-col overflow-hidden rounded-[44px] bg-canvas',
      'sd-status': 'flex h-11 shrink-0 items-center justify-between px-7 pt-1 text-xs font-semibold text-ink',
      'sd-screen': 'min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 pb-36',
      'sd-top': 'flex items-center justify-between gap-3 pt-1',
      'sd-eyebrow': 'text-[10px] font-semibold uppercase tracking-[0.18em] text-faint',
      'sd-title': 'text-[26px] font-semibold leading-tight tracking-tight text-ink',
      'sd-section': 'mt-6 flex items-end justify-between gap-3',
      'sd-section-title': 'text-[15px] font-semibold tracking-tight text-ink',
      'sd-section-link': 'text-[11px] font-semibold text-muted transition-colors active:text-primary',
      'sd-icon-btn': 'inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-[17px] text-ink-soft shadow-card transition-colors active:text-primary',
      'sd-card': 'rounded-card border border-line bg-surface p-4 shadow-card',
      'sd-chip': 'inline-flex shrink-0 items-center gap-1.5 rounded-pill border border-line bg-surface px-3.5 py-2 text-[11px] font-semibold text-muted transition-colors',
      'sd-btn': 'inline-flex items-center justify-center gap-2 rounded-field bg-primary px-4 py-3.5 text-sm font-semibold text-white shadow-teal transition-transform active:scale-[0.98]',
      'sd-btn-lime': 'inline-flex items-center justify-center gap-2 rounded-field bg-lime px-4 py-3.5 text-sm font-bold text-ink shadow-lime transition-transform active:scale-[0.98]',
      'sd-btn-ghost': 'inline-flex items-center justify-center gap-2 rounded-field border border-line bg-surface px-4 py-3.5 text-xs font-semibold text-ink shadow-card transition-colors active:bg-soft',
      'sd-field': 'w-full rounded-field border border-line bg-field px-4 py-3 text-sm text-ink outline-none placeholder:text-faint focus:border-primary',
      'sd-row': 'flex w-full items-center gap-3 border-t border-line py-3.5 text-left first:border-t-0',
      'sd-avatar': 'inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[12px] font-bold text-primary',
      'sd-tab': 'flex flex-1 flex-col items-center gap-1 pt-1 text-[10px] font-semibold text-faint transition-colors',
      'sd-tab-active': 'text-primary',
      'sd-tab-icon': 'text-[21px]',
      'sd-num': 'font-num tabular-nums'
    }
  };
})();
