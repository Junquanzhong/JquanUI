# Pitch Deck Studio — enterprise portal, atom-first

A working enterprise portal (34 pages) built on **JquanUI 4.73** atoms, used as the
reference case for both the product story and the design system.

Open `index.html` directly, or serve the folder:

```powershell
python -m http.server 5178 --directory "D:\wwwroot" --bind 127.0.0.1
# http://127.0.0.1:5178/pitchdeck/index.html
```

`file://` works for browsing. Cross-document transitions (`@view-transition`) only
fire over HTTP and only in Chrome 126+, and every other browser silently ignores them.

## Build

```powershell
powershell -File _partials\build-all.ps1
```

That runs ten renderers, then the chrome pass:

| step | reads | writes |
| --- | --- | --- |
| `render-news.ps1` | `data/news.json` | the list in `news.html` |
| `render-products.ps1` | `data/products.json` | the grid in `products.html` |
| `render-cases.ps1` | `data/cases.json` | `case-<slug>.html`, one page per case |
| `render-cases-index.ps1` | `data/cases.json` | the case index **and** the cross-case comparison table in `cases.html` |
| `render-pricing.ps1` | `data/pricing.json` | plans + comparison table in `pricing.html` |
| `render-status.ps1` | `data/status.json` | component rows + incidents in `status.html` |
| `render-jobs.ps1` | `data/jobs.json` | the open-roles list in `careers.html` |
| `render-job-pages.ps1` | `data/jobs.json` + `_partials/job-page.html` | `career-<slug>.html`, one page per role |
| `render-integrations.ps1` | `data/integrations.json` | the directory in `integrations.html` |
| `render-changelog.ps1` | `data/changelog.json` | the timeline in `changelog.html` |
| `build.ps1` | `_partials/header.html`, `_partials/footer.html` | every page's chrome |

The renderers replace only what sits between their `START` / `END` markers
(`CASES:LIST`, `NEWS:LIST`, `PRODUCTS:GRID`, `PRICING:PLANS`, `PRICING:TABLE`,
`STATUS:SERVICES`, `STATUS:INCIDENTS`, `JOBS:LIST`, `INTEGRATIONS:LIST`, `CHANGELOG:LIST`). Everything
outside those markers — copy, sections, metadata — is untouched, so a rebuild never
eats a hand edit.

The scripts carry a UTF-8 BOM on purpose: Windows PowerShell 5.1 reads BOM-less
scripts as ANSI and would mangle the em dashes and arrows inside them. With the BOM,
`powershell -File` and `pwsh -File` produce byte-identical output.

Pricing keeps its own contract: `render-pricing.ps1` writes the
`[data-price][data-monthly][data-annual]` attributes that `js/pricing.js` swaps, so
the monthly/annual toggle keeps working with zero JS changes.

## Measure

```powershell
powershell -File _partials\measure-tokens.ps1
```

The script and the definitions live together: *total* is every token inside a
`class="…"` attribute across all pages; *hooks* are the tokens that also exist as a
class selector in `css/`, i.e. the hand-written exception layer; *atoms* are the rest,
because the engine generates those at runtime. Current output: 34 pages, 56,583 class
tokens, 53,726 atoms (94.9%), 2,857 hook occurrences across 141 distinct names.

## Layout

```
index.html            cover / pitch deck (hand-built atoms, not injected)
products.html         product grid        <- data/products.json
product-portal.html   customer + partner portal
product-field.html    field service
integrations.html     connector directory <- data/integrations.json
enterprise.html       platform overview, cases, FAQ
industries.html       six industries, one schema
partners.html         referral / implementation / technology tracks
cases.html            case index          <- data/cases.json
case-northline.html   case study 01: inbox -> one record (11 weeks)
case-vantage.html     case study 02: email ordering -> price service (9 weeks)
case-helio.html       case study 03: 14 formats -> one visit record (8 weeks)
pricing.html          plans + comparison  <- data/pricing.json
news.html             newsroom list       <- data/news.json
news-story.html       article
changelog.html        release timeline    <- data/changelog.json
about.html            company
careers.html          open roles          <- data/jobs.json
career-<slug>.html    one page per role   <- data/jobs.json (7 of them)
gallery.html          honours + studio lightbox
photos.html           photo library + lightbox
trust.html            security, certifications, sub-processors
legal.html            privacy notice + service terms
contact.html          contact + map block
status.html           service status      <- data/status.json
404.html              not found
system.html           the design system, shown live
showcase.html         the case study of the build itself
```

## Folders

- `css/` — seven layers: `main` (tokens, shell, header, buttons) → `motion` →
  `overlay` → `collection` → `enterprise` → `inner` → `sections`. Only what atoms
  cannot express lives here: pseudo-elements, keyframes, and the media-query
  overrides that JquanUI's constructed stylesheet would otherwise outrank.
- `js/` — `site.js` (chrome, reveal, toast/modal hooks), `motion.js` (tilt, flip,
  parallax), `hero-webgl.js` (cover), `cursor.js`, `gallery.js`, and page modules.
- `data/` — content JSON: `news`, `products`, `cases`, `pricing`, `status`, `jobs`,
  `integrations`, `changelog`. Add a post, a product, a case, a plan, an incident, a
  role, a connector or a release here, not in the markup. A new case page appears on
  its siblings' "two more" grids automatically; a new plan adds a card and a matching
  column in the comparison table (the plan grid is a fixed 3-up layout, so a fourth
  plan means editing that one class by hand).
- A case's `result.pairs` drives both the case page's before/after list and the
  `cases.html` comparison table, so a new pair key appears in both at once; `jobs.json`
  carries `salary` and `closing`, which fill the hero facts and the apply card on
  each role page.
- `assets/` — source images plus 640/1280 responsive variants.
- `_partials/` — header, footer, and the build scripts.

## Two rules that keep the build honest

1. **Atoms before CSS.** Layout, spacing, type and colour come from utility classes;
   a custom class is the exception, not the default. Roughly 95% of class tokens on
   the site are atoms.
- **Two levels of navigation.** The header carries seven top-level entries; Products,
  Platform, Cases and Company open a panel. The panel shell is CSS (`.pd-menu-panel`,
  hover / `:focus-within` / `[data-open]`); the rows inside are atoms, and `js/site.js`
  adds only what CSS cannot — tap, Escape, outside-click. `build.ps1` maps every page to
  one `{{A_*}}` key, so a new page highlights its section without touching the header.
  The deck (`index.html`) keeps its section anchors and gets a single `Site` panel.
2. **No duplicated chrome.** Header and footer live once, in `_partials/`, and are
   injected. Content lives once, in `data/`, and is rendered.

`system.html` shows the atoms, components and motion primitives live;
`showcase.html` documents how the migration was measured.

## Static gate

```
node scripts/verify-pitchdeck.cjs      # 20/20 checks · 34 pages
```

Twenty checks, no browser needed. They cover:

| Group | What is asserted |
| --- | --- |
| Structure | doctype + `<html lang="zh-CN">`, charset / viewport / title on all 34 pages |
| Head meta | description, canonical, `og:title` / `og:description`, theme-color, favicon — 404 is exempt (it is `noindex`) |
| Engine | exactly one `jquanui@4.75.0/dist/core/JquanUI@Core.min.js` reference per page, no stale version, `print.css` wired |
| Atomic discipline | no `<style>` block, no inline `style=`, no bare `href="#"` |
| Media contract | every `<img>` has `alt`; every image except the lightbox `data-gl` frame carries intrinsic `width`/`height` |
| Assets | every local `href` / `src` resolves on disk |
| Cache | every `?v=` token is 8 hex characters of the file's own hash |
| Navigation | all 34 pages reachable from `index.html` by following internal links |
| i18n | `i18n/zh-CN.json` parses, no empty or template-dirty values; every visible string on copy pages has an entry (4,570 strings, 100%) |
| Lightbox | `gl-box` + `data-gl` present on the four frame pages and wired in `js/gallery.js` |

Two deliberate exemptions keep the gate from crying wolf: `system.html`,
`changelog.html` and `showcase.html` document class names, colour swatches, API names
and version numbers, so their technical strings stay English by design — the same
scope the runtime walker skips through `code` / `pre`. Brand names, addresses, initials,
version tokens and numeric callouts are whitelisted inside the script.