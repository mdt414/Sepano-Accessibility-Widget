# Sepano Accessibility Widget

![Banner Image](banner.png)

An accessibility menu for websites. Visitors can enlarge text, change spacing,
switch color filters and turn on reading aids. Their choices are saved in the
browser and applied on every page.

The widget makes no requests to other servers: the script, the translations
and the dyslexia font are all served from your own site.

## Features

- **Content:** font size (50–200%), bold text, line height, text spacing,
  dyslexia font, highlighted links and headings.
- **Text color:** five text colours (black, blue, green, red, purple), each
  at least 8:1 on white. On a dark page (dark mode) the menu offers five light
  colours instead (white, light blue, light green, pink, lavender), each at
  least 9:1 on Bootstrap's dark background, and it switches set when the site
  switches mode. A colour from the other set is kept but not applied until the
  page matches again. Links keep their own colour. It cannot be combined with
  dark or light contrast, which set their own text colour.
- **Color:** monochrome, low and high saturation, high contrast, light and
  dark contrast.
- **Tools:** big cursor, stop animations, reading guide (mouse, pen, touch and
  keyboard: the arrow keys scroll the text through the strip, and move the strip
  at the first and last lines; Tab brings it to the focused element).
- **Persian and English menus.** Persian is the default and is laid out right
  to left. The site picks the language; visitors can only switch it when the
  site allows it.
- **Persian/Arabic-aware:** on pages in a joined script, "text spacing" widens
  the space between words instead of between letters (which would break the
  joins), and the Latin-only dyslexia font is not offered.
- **Site-chosen features:** the site can offer only some features (see
  [Choosing features](#choosing-features)); the rest are not drawn, and a
  visitor's saved choice of a feature the site no longer offers is dropped.
- **Hidden when printing.**
- **Accessible itself:** the menu is a keyboard-operable dialog (focus moves
  into it, Tab stays inside, Escape closes it), toggles announce their on/off
  state, and the font size change is announced to screen readers. See
  [Standards](#standards).

## Standards

Checked on Persian and English pages, with the menu closed and open:

- **WCAG 2.2 AAA:** no violations in axe-core (including 7:1 contrast and
  44×44px targets); Lighthouse accessibility score 100. Focus is always
  visible, and every option says whether it is on. axe skips many Persian
  strings in its contrast rules, so `audit/run-checks.mjs` also measures the
  contrast of every visible text itself.
- **W3C markup and CSS:** the widget's rendered HTML and all the CSS it adds
  (its own and the page tools') validate without errors. Its styles go in
  `<head>`, not inside the page body.
- **Mobile:** works down to 320px wide (and at 400% zoom): the menu fills the
  screen and scrolls, with no horizontal scrolling.
- **Privacy and HTTPS:** no requests to other servers, no tracking.

These cover the technology items of the UN E-Government Survey (EGDI/OSI and
LOSI: accessibility, markup and display standards, mobile, browser
compatibility). They are about the widget only: a site is judged on its own
content too, and a widget does not make an inaccessible page conform.

Not included: text-to-speech. Browsers and Windows have no built-in Persian
voice, so it would need a Persian speech service on your own server.

Supported browsers: current Chrome, Edge, Firefox and Safari (focus rings
need Safari 15.4 or later).

## Look and fonts

The widget follows the Sepano brand guidelines: a navy hexagon button with a
green edge, a navy menu header, Mist background, white cards, and Sepano
green for selected options and the main action. Colours are CSS variables on
`.asw-container` (see `src/views/widget/widget.css`); every text/background
pair meets WCAG AAA (7:1 or more).

A site can use its own two colours instead (`data-asw-primary-color` and
`data-asw-accent-color`, as `#rrggbb`):

- **Primary** (header, button, labels, focus rings) must reach 7:1 against
  white and the Mist background `#F1F6F4`.
- **Accent** (selected options, the reset button, the button's edge) must reach
  7:1 against white or against dark text `#0B1B28`; the widget picks whichever
  text colour passes.

The hover shade, the tint behind selected options and the focus colour on the
header are worked out from the two so they keep AAA contrast. A colour that
does not pass is ignored (with a console warning) and the Sepano colour is
used, so the widget never drops below AAA.

The menu uses **Yekan Bakh** when the page has loaded it (the **FaNum** cut,
with Persian digits, when the menu is in Persian), then Inter, then the
system font. Yekan Bakh is a commercial font licensed per site, so it
is **not bundled**: on Sepano sites that already load it (under the family
name `Yekan Bakh FaNum` or `Yekan Bakh`), the widget picks it up automatically.

## Installation

Build the widget (see [Development](#development)) and copy the whole `dist/`
folder to your site, keeping `fonts/` next to the script:

```
/assets/sepano/sepano-accessibility.umd.js
/assets/sepano/fonts/OpenDyslexic-Regular.woff2
```

Then add the script to your pages:

```html
<script src="/assets/sepano/sepano-accessibility.umd.js" defer></script>
```

The widget adds `<style>` elements to `<head>` and sets a few inline styles.
If your site sends a Content-Security-Policy, `style-src` must allow them
(for example `'unsafe-inline'`).

### Options

Set options as `data-asw-*` attributes on the script tag:

| Attribute | Default | Description |
| --- | --- | --- |
| `data-asw-lang` | `fa` | Menu language: `fa` (Persian) or `en` (English). |
| `data-asw-allow-language-change` | not set (off) | Add it (or set it to `true`) to show a language list in the menu so visitors can switch between Persian and English. Off: the list is hidden and the menu always uses `data-asw-lang`. |
| `data-asw-position` | `bottom-left` | `bottom-left`, `bottom-right`, `bottom-center`, `top-left`, `top-right`, `top-center`, `center-left`, `center-right` |
| `data-asw-offset` | `20,20` | Distance from the screen edges in px, as `x,y` (one value sets both). |
| `data-asw-size` | `58` | Button size in px (44–200; never below 44px, the WCAG AAA target size). |
| `data-asw-font-url` | `fonts/OpenDyslexic-Regular.woff2` next to the script | Where the dyslexia font is served from. |
| `data-asw-features` | not set (all) | Comma-separated feature keys to offer (see [Choosing features](#choosing-features)). Unknown keys are ignored. If none of the keys is known, the widget is not shown. |
| `data-asw-primary-color` | Sepano navy `#182F3F` | Main colour, `#rrggbb` (see [Look and fonts](#look-and-fonts)). |
| `data-asw-accent-color` | Sepano green `#3FCF8A` | Accent colour, `#rrggbb`. |

Example for a Persian site (Persian menu, no language list):

```html
<script src="/assets/sepano/sepano-accessibility.umd.js" defer
        data-asw-position="bottom-right"
        data-asw-offset="24,24"></script>
```

Example for an English site where visitors may switch to Persian:

```html
<script src="/assets/sepano/sepano-accessibility.umd.js" defer
        data-asw-lang="en"
        data-asw-allow-language-change></script>
```

Example offering only some features, in the site's own colours:

```html
<script src="/assets/sepano/sepano-accessibility.umd.js" defer
        data-asw-features="font-size,text-color,dark-contrast,stop-animations"
        data-asw-primary-color="#5B2A86"
        data-asw-accent-color="#F2B705"></script>
```

The page's own `<html lang>` does not change the menu language. It is still
read to adapt tools to Persian/Arabic text (see above).

### Choosing features

| Menu group | Keys |
|---|---|
| Content | `font-size`, `text-color`, `highlight-title`, `highlight-links`, `readable-font`, `letter-spacing`, `line-height`, `font-weight` |
| Color | `dark-contrast`, `light-contrast`, `high-contrast`, `high-saturation`, `low-saturation`, `monochrome` |
| Tools | `readable-guide`, `stop-animations`, `big-cursor` |

These keys are a stable contract: they will not be renamed. A group with no
offered feature is left out of the menu. `readable-font` is never shown on
Persian/Arabic pages, so a site that offers only that feature on such pages
shows a menu with just the reset button.

### JavaScript API

Once started, the widget exposes `window.SepanoPlugin`:

```js
window.SepanoPlugin.changeLanguage("en"); // "fa" or "en"; works even when the list is hidden
window.SepanoPlugin.openMenu();
window.SepanoPlugin.closeMenu();
window.SepanoPlugin.reset(); // clear the visitor's settings
```

### Using it as a module

The ESM and CommonJS builds do not start anything on import, so they are safe
to import in server-side-rendered apps. Call `init()` in the browser:

```js
import { init } from "sepano-accessibility-widget";

init({
  position: "bottom-right",
  fontUrl: "/fonts/OpenDyslexic-Regular.woff2" // serve this file yourself
});
```

`init()` accepts the same options as the attributes above (`lang`,
`allowLanguageChange`, `position`, `offset`, `size`, `fontUrl`, `features` as an
array of keys, `primaryColor`, `accentColor`) and returns a promise of the
`SepanoPlugin` API. Calling it more than once adds only one widget.

## Development

```bash
npm ci
npm run watch      # rebuild the <script> build on change
npm run build      # build dist/ (all formats, minified)
npm run lint
npm run typecheck
npm run check      # lint + typecheck + build, as in CI
```

`dist/` is not committed. Installing the package from git (for example
`npm install github:mdt414/Sepano-Accessibility-Widget#v3.1.1`) builds it
through the `prepare` script.

Translations are in `src/locales/fa.json` and `src/locales/en.json`, one flat
object per language, keyed by the English text. To add a language, add its file
and an entry in `LANGUAGES` (`src/i18n/Languages.ts`).

## License

MIT. See [LICENSE](LICENSE).

Based on the Sienna Accessibility Widget by Benny Luk (MIT License).
The bundled OpenDyslexic font is licensed under the SIL Open Font License 1.1
(`assets/fonts/OFL.txt`).
