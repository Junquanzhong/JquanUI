# Fluid design tokens and theme examples

## Fluid design tokens

Repeated responsive spacing and typography can be named once instead of scattering arbitrary `clamp(...)` values through templates:

```js
window.JQUAN_CONFIG = {
  theme: {
    extend: {
      fluid: {
        spacing: {
          section: ['3rem', '6vw', '6rem'],
          frame: { min: '18rem', preferred: '80vw', max: '72rem' }
        },
        fontSize: {
          display: {
            min: '2.25rem',
            preferred: '6vw',
            max: '4.5rem',
            lineHeight: '1.05'
          }
        }
      }
    }
  }
};
```

```html
<section class="py-fluid-section max-w-fluid-frame">
  <h1 class="text-fluid-display">Fluid heading</h1>
</section>
```

Fluid spacing names work anywhere the shared spacing scale is used, including `p-*`, `m-*`, `gap-*`, `w-*`, `h-*`, `max-w-*`, and safe-area offsets such as `pb-safe-fluid-section`. A complete `clamp(...)` string is also accepted. Invalid or incomplete token definitions are ignored instead of emitting broken CSS.

Project motion can live in the same theme config and is emitted by both the runtime and build-time extractor:

```js
window.JQUAN_CONFIG = {
  theme: {
    extend: {
      keyframes: {
        'brand-reveal': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' }
        }
      },
      animation: { 'brand-reveal': 'brand-reveal 600ms ease both' }
    }
  }
};
```

Use it with `class="animate-brand-reveal motion-reduce:animate-none"`.

Modern form controls can use native sizing, theme integration, and caret colors without custom CSS:

```html
<textarea class="field-sizing-content color-scheme-light caret-current"></textarea>
<input class="field-sizing-fixed color-scheme-dark caret-current" />
```

Modern typography and fragmented text can use `text-wrap-stable`, `text-box-trim-both`, `text-box-edge-cap`, `interpolate-size-allow-keywords`, `box-decoration-clone`, and `box-decoration-slice` without a CSS file.

