(function () {
  // 深色档统一收在这里：结构性容器由 shortcut 里的 dark: 变体承担，
  // 渐变与手机框这类「引擎表达不了」的样式放 greenloop-theme.css。
  var D = {
    canvas: '#0B1410',
    surface: '#14211B',
    soft: '#1A2A22',
    line: '#27392F',
    ink: '#EAF3ED',
    muted: '#9BB0A4',
    faint: '#6C8277',
    field: '#101C16'
  };

  window.JQUAN_CONFIG = {
    theme: {
      extend: {
        colors: {
          canvas: '#F5F7F4',
          surface: '#FFFFFF',
          'surface-soft': '#EFF3EE',
          line: '#E2E8E0',
          ink: '#14201A',
          muted: '#6B7A72',
          faint: '#9AA8A0',
          primary: '#12A150',
          'primary-deep': '#0A7C3B',
          leaf: '#7BC96F',
          amber: '#F0A03C',
          'amber-deep': '#B87320',
          sky: '#2E9BD6',
          danger: '#E5573F'
        },
        borderRadius: {
          card: '18px',
          pill: '999px',
          field: '14px'
        },
        boxShadow: {
          card: '0 2px 10px rgba(20, 32, 26, 0.05)',
          float: '0 14px 36px rgba(20, 32, 26, 0.12)',
          phone: '0 40px 90px rgba(11, 20, 16, 0.35)'
        },
        fontFamily: {
          sans: ['-apple-system', 'Segoe UI', 'Microsoft YaHei UI', 'sans-serif']
        }
      }
    },
    shortcuts: {
      'gl-app': 'flex min-h-dvh w-full items-center justify-center bg-canvas font-sans text-ink antialiased dark:bg-[' + D.canvas + '] dark:text-[' + D.ink + ']',
      'gl-phone': 'relative flex h-[844px] w-[390px] flex-col overflow-hidden rounded-[44px] bg-canvas dark:bg-[' + D.canvas + ']',
      'gl-status': 'flex h-11 shrink-0 items-center justify-between px-7 pt-1 text-xs font-semibold text-ink dark:text-[' + D.ink + ']',
      'gl-screen': 'min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 pb-4',
      'gl-greet': 'flex items-start justify-between gap-3 pt-1',
      'gl-avatar': 'inline-flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/12 text-sm font-semibold text-primary-deep dark:bg-primary/20 dark:text-[#8FE0AE]',
      'gl-icon-btn': 'relative inline-flex size-10 items-center justify-center rounded-full bg-surface text-muted shadow-card transition-colors active:bg-surface-soft dark:bg-[' + D.surface + '] dark:text-[' + D.muted + ']',
      'gl-badge': 'absolute -right-0.5 -top-0.5 inline-flex min-w-4 items-center justify-center rounded-pill bg-danger px-1 text-[10px] font-semibold leading-4 text-white',
      'gl-card': 'rounded-card bg-surface p-4 shadow-card dark:bg-[' + D.surface + ']',
      'gl-kpi-label': 'text-[11px] font-medium uppercase tracking-[0.14em] text-muted dark:text-[' + D.muted + ']',
      'gl-kpi-value': 'mt-1 text-2xl font-semibold tracking-tight text-ink dark:text-[' + D.ink + ']',
      'gl-kpi-note': 'mt-0.5 text-[11px] text-muted dark:text-[' + D.muted + ']',
      'gl-quick': 'flex flex-col items-center gap-2 rounded-card bg-surface px-2 py-3 text-[11px] text-muted shadow-card transition-transform active:scale-95 dark:bg-[' + D.surface + '] dark:text-[' + D.muted + ']',
      'gl-quick-icon': 'inline-flex size-10 items-center justify-center rounded-field bg-primary/10 text-lg text-primary dark:bg-primary/15 dark:text-[#8FE0AE]',
      'gl-section': 'mt-6 flex items-center justify-between',
      'gl-section-title': 'text-base font-semibold text-ink dark:text-[' + D.ink + ']',
      'gl-section-link': 'text-xs text-muted transition-colors active:text-primary dark:text-[' + D.muted + ']',
      'gl-chip': 'inline-flex shrink-0 items-center gap-1 rounded-pill px-2.5 py-1 text-[11px] font-medium',
      'gl-chip-live': 'bg-primary/12 text-primary-deep dark:bg-primary/20 dark:text-[#8FE0AE]',
      'gl-chip-warm': 'bg-amber/15 text-amber-deep dark:bg-amber/20 dark:text-[#F3C179]',
      'gl-chip-mute': 'bg-surface-soft text-muted dark:bg-[' + D.soft + '] dark:text-[' + D.muted + ']',
      'gl-inline-card': 'mt-3 flex items-center gap-3 rounded-card border border-line bg-surface p-3 dark:border-[' + D.line + '] dark:bg-[' + D.surface + ']',
      'gl-tabbar': 'relative z-20 flex shrink-0 items-stretch justify-between border-t border-line bg-surface px-3 pt-2 dark:border-[' + D.line + '] dark:bg-[' + D.surface + ']',
      'gl-tab': 'flex flex-1 flex-col items-center gap-1 pb-2 pt-1 text-[10px] text-faint transition-colors dark:text-[' + D.faint + ']',
      'gl-tab-active': 'text-primary dark:text-[#8FE0AE]',
      'gl-tab-icon': 'text-[22px]',
      'gl-scan': 'relative -mt-7 flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-2xl text-white shadow-float active:scale-95',
      'gl-btn': 'inline-flex w-full items-center justify-center gap-2 rounded-field bg-primary px-4 py-3.5 text-sm font-semibold text-white transition-colors active:bg-primary-deep',
      'gl-btn-soft': 'inline-flex items-center justify-center gap-2 rounded-field border border-line bg-surface px-4 py-2.5 text-xs font-medium text-ink transition-colors active:bg-surface-soft dark:border-[' + D.line + '] dark:bg-[' + D.surface + '] dark:text-[' + D.ink + ']',
      'gl-field': 'w-full rounded-field border border-line bg-surface px-3.5 py-3 text-sm text-ink outline-none placeholder:text-faint focus:border-primary dark:border-[' + D.line + '] dark:bg-[' + D.field + '] dark:text-[' + D.ink + ']',
      'gl-label': 'mb-2 block text-xs font-medium text-muted dark:text-[' + D.muted + ']',
      'gl-timeline-item': 'relative grid gap-1 pb-5 pl-7',
      'gl-timeline-dot': 'absolute left-0 top-0.5 inline-flex size-5 items-center justify-center rounded-full bg-primary/12 text-[10px] text-primary dark:bg-primary/20 dark:text-[#8FE0AE]',
      'gl-timeline-line': 'absolute left-[9px] top-6 h-[calc(100%-1.5rem)] w-px bg-line dark:bg-[' + D.line + ']',
      'gl-price-card': 'flex w-[132px] shrink-0 snap-start flex-col gap-1 rounded-card bg-surface p-3 shadow-card dark:bg-[' + D.surface + ']',
      'gl-row': 'flex items-center justify-between gap-3 border-t border-line py-3.5 dark:border-[' + D.line + ']'
    }
  };
})();
