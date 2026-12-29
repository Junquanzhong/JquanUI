(function () {
  // Mint 薄荷 · 加密钱包 App
  // 深墨绿底 + 薄荷荧光主色 + 酸性青柠点缀。深色主题，语义色直接用亮色即可在深底上作为文字。
  var C = {
    canvas: '#06110C',
    surface: '#0C1B14',
    soft: '#12271D',
    line: '#1E3328',
    field: '#0A1710'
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
          ink: '#E9FBF1',
          'ink-soft': '#C9E6D6',
          muted: '#7C9C8B',
          faint: '#55705F',
          primary: '#7CFFB2',
          'primary-deep': '#2FD98A',
          'primary-soft': '#12291D',
          lime: '#B6FF3C',
          'lime-deep': '#8CC215',
          up: '#4ADE80',
          down: '#FF5D7A',
          sky: '#6FC6FF',
          'sky-deep': '#2E8FC4',
          violet: '#A78BFA',
          'violet-deep': '#6D4FD6',
          amber: '#FFC860',
          'amber-deep': '#B4831E',
          coral: '#FF7A5C',
          'coral-deep': '#C24A30'
        },
        borderRadius: {
          card: '24px',
          field: '16px',
          pill: '999px',
          key: '20px'
        },
        boxShadow: {
          card: '0 1px 0 rgba(255, 255, 255, 0.05) inset, 0 12px 28px rgba(0, 0, 0, 0.35)',
          float: '0 22px 48px rgba(0, 0, 0, 0.5)',
          phone: '0 44px 96px rgba(0, 0, 0, 0.6)',
          mint: '0 12px 28px rgba(124, 255, 178, 0.22)',
          lime: '0 10px 22px rgba(182, 255, 60, 0.28)'
        },
        fontFamily: {
          sans: ['-apple-system', 'Segoe UI', 'Microsoft YaHei UI', 'sans-serif'],
          num: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace']
        }
      }
    },
    shortcuts: {
      'mi-app': 'flex min-h-dvh w-full items-center justify-center bg-canvas font-sans text-ink antialiased',
      'mi-phone': 'relative flex h-[844px] w-[390px] flex-col overflow-hidden rounded-[44px] bg-canvas',
      'mi-status': 'flex h-11 shrink-0 items-center justify-between px-7 pt-1 text-xs font-semibold text-ink',
      'mi-screen': 'min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 pb-32',
      'mi-top': 'flex items-center justify-between gap-3 pt-1',
      'mi-eyebrow': 'text-[10px] font-semibold uppercase tracking-[0.18em] text-faint',
      'mi-title': 'text-[24px] font-semibold leading-tight tracking-tight text-ink',
      'mi-section': 'mt-6 flex items-end justify-between gap-3',
      'mi-section-title': 'text-[15px] font-semibold tracking-tight text-ink',
      'mi-section-link': 'text-[11px] font-semibold text-muted transition-colors active:text-primary',
      'mi-icon-btn': 'inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-[17px] text-ink-soft transition-colors active:text-primary',
      'mi-card': 'rounded-card border border-line bg-surface p-4 shadow-card',
      'mi-chip': 'inline-flex shrink-0 items-center gap-1.5 rounded-pill border border-line bg-surface px-3.5 py-2 text-[11px] font-semibold text-muted transition-colors',
      'mi-btn': 'inline-flex items-center justify-center gap-2 rounded-field bg-primary px-4 py-3.5 text-sm font-bold text-[#04140C] shadow-mint transition-transform active:scale-[0.98]',
      'mi-btn-lime': 'inline-flex items-center justify-center gap-2 rounded-field bg-lime px-4 py-3.5 text-sm font-bold text-[#101A00] shadow-lime transition-transform active:scale-[0.98]',
      'mi-btn-ghost': 'inline-flex items-center justify-center gap-2 rounded-field border border-line bg-surface px-4 py-3.5 text-xs font-semibold text-ink shadow-card transition-colors active:bg-soft',
      'mi-field': 'w-full rounded-field border border-line bg-field px-4 py-3 text-sm text-ink outline-none placeholder:text-faint focus:border-primary-deep',
      'mi-row': 'flex w-full items-center gap-3 border-t border-line py-3.5 text-left first:border-t-0',
      'mi-avatar': 'inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[12px] font-bold text-primary',
      'mi-tab': 'flex flex-1 flex-col items-center gap-1 pt-1 text-[10px] font-semibold text-faint transition-colors',
      'mi-tab-active': 'text-primary',
      'mi-tab-icon': 'text-[21px]',
      'mi-num': 'font-num tabular-nums'
    }
  };
})();
