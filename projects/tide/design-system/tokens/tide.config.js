(function () {
  // Tide 潮 · 深海生鲜独立站
  // 深海蓝绿 + 珊瑚橙单主题（与 mint 的墨绿薄荷、volt 的深蓝青、pulse 的玻璃蓝拉开）。
  // 水下焦散在 scripts/ti-sea.js，商城交互在 scripts/ti-shell.js，
  // 复合组件样式全部收在 tide-theme.css（ti- 前缀），此处只提供颜色 token 与少量通用行类。

  window.JQUAN_CONFIG = {
    theme: {
      extend: {
        colors: {
          paper: '#f7faf9',
          white: '#ffffff',
          ink: '#0b1c24',
          'ink-soft': '#25414c',
          muted: '#5f7b86',
          line: '#d8e6e4',
          'line-soft': '#eaf1ef',
          foam: '#eef7f6',
          shallow: '#7fd8d3',
          aqua: '#2ec4bd',
          teal: '#16808c',
          sea: '#0a4a5e',
          deep: '#062c3e',
          abyss: '#03121d',
          void: '#010a12',
          coral: '#ff6440',
          'coral-deep': '#d8461f',
          amber: '#e8a33d',
          ok: '#1f9d6b',
          warn: '#d08b1c',
          cold: '#4aa3d6'
        },
        borderRadius: {
          card: '18px',
          soft: '12px',
          pill: '999px'
        },
        boxShadow: {
          card: '0 1px 2px rgba(6, 44, 62, 0.06), 0 8px 24px -12px rgba(6, 44, 62, 0.12)',
          float: '0 2px 6px rgba(6, 44, 62, 0.08), 0 24px 60px -28px rgba(6, 44, 62, 0.28)'
        },
        fontFamily: {
          sans: ['Inter', 'PingFang SC', 'Microsoft YaHei', 'system-ui', 'sans-serif']
        }
      }
    },
    shortcuts: {
      'ti-app': 'm-0 min-h-dvh bg-paper font-sans text-ink antialiased',
      'ti-row': 'flex items-center justify-between gap-4 border-b border-line-soft py-4',
      'ti-kv': 'flex items-baseline justify-between gap-3',
      'ti-note': 'text-xs leading-relaxed text-muted'
    }
  };
})();
