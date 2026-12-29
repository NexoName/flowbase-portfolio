# Flowbase — SaaS website concept

A complete, premium multi-page website for **Flowbase**, a fictional team workspace and project management SaaS. The site was designed and built as a portfolio sample to demonstrate website design and front-end development for a prospective client.

> Flowbase is a fictional SaaS website concept created for portfolio demonstration.

Nothing on the site connects to a real company, product, account system, payment provider, or analytics service. Product features, prices, plans, dashboards, and workspace content are illustrative.

---

## Highlights

- **Five complete pages plus a custom 404 page**, all responsive from 320px upward.
- **Original visual identity**: bright paper-white surfaces, a restrained indigo palette, editorial serif accents, generous spacing, and soft rounded components.
- **Original product mockups built entirely in HTML and CSS**: a full workspace dashboard, project overview, task detail, comment thread, kanban board, reporting view, and monthly calendar. No screenshots or external images are used.
- **Lightweight vanilla stack**: semantic HTML, hand-written CSS, and a small amount of dependency-free JavaScript. No frameworks, build step, paid APIs, or third-party scripts.
- **Accessible interactions**: skip link, landmarks, visible focus states, labelled controls, keyboard-friendly tabs, an accessible mobile menu, live form feedback, and reduced-motion support.
- **Progressive enhancement**: content and styles are plain HTML and CSS. JavaScript adds the mobile menu, workflow panels, pricing toggle, scroll-spy, reveal motion, and form validation.
- **SEO and sharing metadata** on every page, with local Open Graph image, sitemap, robots file, and custom 404.

## Pages

| Page | File | What it covers |
| --- | --- | --- |
| Home | `index.html` | Announcement bar, hero, dashboard preview, benefits, six-feature overview, interactive workflow, illustrative pricing preview, closing CTA |
| Features | `features.html` | Six feature sections with mockups: projects, tasks, collaboration, workflows, reporting, calendar; sticky section navigation; foundations band |
| Pricing | `pricing.html` | Free, Pro, and Business sample plans, monthly/annual toggle, comparison table, pricing FAQ, clear illustrative-pricing notices |
| About | `about.html` | Concept, mission, four design principles, product philosophy, and an explicit “what it is / what it is not” section |
| Contact | `contact.html` | Validated contact form with demo mode, optional endpoint support, and an explanation of how the sample behaves |
| 404 | `404.html` | Custom “This page drifted off the board” page with recovery links |

## Project structure

```text
.
├── index.html
├── features.html
├── pricing.html
├── about.html
├── contact.html
├── 404.html
├── assets/
│   ├── css/
│   │   ├── tokens.css        # Fonts, color, spacing, radii, shadows, motion tokens
│   │   ├── base.css          # Reset, typography, layout helpers, reveal motion
│   │   ├── components.css    # Buttons, header, footer, cards, pricing cards, CTA, app chrome
│   │   ├── home.css          # Home page sections and the main dashboard mockup
│   │   └── pages.css         # Shared page hero, Features, Pricing, About, Contact, 404
│   ├── js/
│   │   ├── main.js           # Navigation, announcement, reveal, tabs, billing toggle, scroll-spy
│   │   └── contact.js        # Contact form validation, demo mode, optional endpoint POST
│   ├── fonts/                # Self-hosted WOFF2 files (3 files)
│   └── images/
│       ├── favicon.svg
│       └── og-cover.png      # 1200 × 630 local social-share image
├── _headers                  # Cloudflare Pages response headers and cache policy
├── .htmlvalidate.json        # HTML validation config (allows inline CSS custom properties)
├── robots.txt
├── sitemap.xml
└── README.md
```

## Design system

The design system lives in `assets/css/tokens.css`.

- **Color**: deep ink (`#0b1028`–`#333c62`), paper white and cool canvas surfaces, a restrained indigo brand range (`#4055ee` primary, `#3246da` hover, `#2839bd` deep), and small doses of sky, mint, amber, and coral for status cues.
- **Typography**:
  - **Bricolage Grotesque** for display headings and the wordmark.
  - **Instrument Sans** for body copy, navigation, and interface mockups.
  - **Instrument Serif Italic** for accent phrases and the 404 numeral.
  - All three are self-hosted WOFF2 files from Fontsource and are distributed under the SIL Open Font License.
- **Shape and spacing**: pill buttons, rounded cards from 12px to 36px, a 1160px content container, fluid gutters, and section spacing that scales with the viewport.
- **Motion**: subtle scroll reveals, soft floating cards, tab panel fades, and hover lifts using only `transform` and `opacity`. All animations respect `prefers-reduced-motion`.

To adjust the brand look, change the custom properties in `tokens.css`; components consume those variables rather than hard-coded colors.

## Run locally

There is no build step or dependency install.

```bash
# From the project root
python3 -m http.server 8080
# Then open http://localhost:8080
```

Any static file server works. Open the site through a server rather than double-clicking files so that relative paths and `sessionStorage` behave like production. JavaScript should stay enabled: the mobile menu, workflow step panels, pricing toggle, and form validation depend on it. Without JavaScript, the pages remain readable and the footer links still work, but those enhancements are inactive.

## Interactions

- **Announcement bar**: dismissible; the choice is kept for the current browser session.
- **Header**: sticky with a subtle scrolled state. On screens up to 900px, the primary navigation becomes a menu that closes on link click, outside click, Escape, or resize. Focus moves into the menu and returns to the toggle on Escape.
- **Workflow steps** (`index.html`): an accessible tab set with click and keyboard support (`Arrow` keys, `Home`, `End`). Only one panel is visible at a time.
- **Pricing toggle** (`pricing.html`): switches between monthly and annual sample prices and notes. It is a local UI demonstration only; no checkout exists.
- **Feature scroll-spy** (`features.html`): highlights the current section in the sticky feature navigation.
- **FAQ** (`pricing.html`): native `<details>` elements with a shared `name` for single-open behavior.
- **Scroll reveals**: progressive enhancement via `IntersectionObserver`; reveal sections stay visible when JavaScript is off or motion is reduced.

## Contact form and optional endpoint

`contact.html` is a working front-end form with a clear boundary:

- **Demo mode is the default.** The form validates in the browser. With no endpoint configured, a valid submission shows: “Demo mode: message validated, not sent.” Nothing is transmitted or stored.
- **Validation rules**: required name (2–80 characters), required valid email, required topic, required message (20–1,200 characters), and a required demo-mode acknowledgement. Errors are shown inline, tied to inputs with `aria-describedby`/`aria-invalid`, and the first invalid field receives focus. A polite live region announces submission feedback.
- **Plan pre-selection**: links such as `contact.html?plan=Pro` preselect the matching topic.

### Enabling a real POST endpoint

Add your endpoint URL to the empty meta tag in `contact.html`:

```html
<meta name="flowbase-form-endpoint" content="https://your-form-endpoint.example/submit">
```

The page copy, mode note, and submit feedback update automatically.

- Valid submissions are sent as a `POST` with `Content-Type: application/json`.
- Payload fields: `name`, `email`, `teamSize`, `topic`, `message`, `consent`, `source`.
- A `2xx` response resets the form and shows a success message. Non-`2xx` responses and network failures show an inline error and re-enable the button.
- The browser calls the endpoint directly, so the endpoint must allow cross-origin requests from your site. Do not put secret API keys in this static file; use a server-side proxy or a form service that accepts public form IDs.

No endpoint is included with the project.

## Pricing and credibility notes

- Pricing is clearly marked as **illustrative** on the home page, pricing page, plan cards, and the footer notice box.
- Plan buttons open the contact page; there is no checkout, sign-up, or payment flow.
- The site contains **no testimonials, customer logos, customer counts, awards, business metrics, team biographies, or historical claims**.
- The dashboard and report mockups contain sample workspace data (“Atlas Studio”, “Maya Chen”, and similar) only to make the interface illustrations feel real. These are not real people or customers.
- The footer on every page contains the exact notice: “Flowbase is a fictional SaaS website concept created for portfolio demonstration.”

## Accessibility

- Semantic landmarks (`header`, `nav`, `main`, `footer`) and one `h1` per page.
- “Skip to content” link on every page.
- Keyboard-operable menu, tabs, billing toggle, FAQ, and form controls.
- `aria-current="page"` in the navigation, `aria-expanded`/`aria-controls` on the menu button, and labelled icon-only buttons.
- Visible `:focus-visible` outlines and a minimum 44px touch target for primary controls.
- Decorative mockups are either marked `aria-hidden` or given a descriptive `role="img"` label.
- Color choices target readable contrast on text and controls.
- Reduced-motion styles disable smooth scrolling and transition-heavy effects.

## Performance

- No third-party requests, CSS frameworks, JavaScript libraries, analytics, or external images.
- Three self-hosted font files (about 96 KB total); the two main faces are preloaded.
- CSS and JavaScript are small, deferred where appropriate, and use no bundler.
- Animations are limited to `transform` and `opacity`; reveal observers unobserve elements after they appear.
- The social image, favicon, and all mockups are local.

## Quality checks

These checks were run against the finished project:

- **HTML validation**: `npx --yes html-validate@9 "*.html"` — 0 errors. `.htmlvalidate.json` disables only the `no-inline-style` rule, because mockup bars and reveal delays use inline custom properties such as `--h`, `--p`, and `--delay`.
- **JavaScript syntax**: `node --check assets/js/main.js` and `node --check assets/js/contact.js`.
- **Links and assets**: every local link, in-page anchor, stylesheet, font, script, icon reference, and image resolves, and each page contains the exact footer notice.
- **Responsive checks**: all six pages at 320, 360, 390, 768, 1024, and 1440 pixels wide — no horizontal overflow and no console or page errors.
- **Interaction checks**: mobile menu open/close/Escape/navigation, announcement dismissal, workflow tabs by click and keyboard, pricing toggle, FAQ single-open behavior, feature scroll-spy, scroll reveals, contact validation (empty, invalid, demo success, configured-endpoint success and failure), and plan pre-selection.
- **Accessibility audit**: axe-core 4.10.2 with WCAG 2.0/2.1 A and AA tags — 0 violations on all six pages at desktop width and on the Home, Pricing, and Contact pages at 390 pixels wide.

To repeat the HTML check:

```bash
npx --yes html-validate@9 "*.html"
```

## Deploying to Cloudflare Pages

The site is ready for Cloudflare Pages as a plain static project.

1. Push this repository to GitHub (already configured) or connect the repository in the Cloudflare Pages dashboard.
2. Use these build settings:
   - **Framework preset**: None
   - **Build command**: leave empty
   - **Build output directory**: `/` (or `.`)
3. Deploy. No environment variables, Functions, or server runtime are needed.

Included deployment files:

- `_headers`: adds `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, and `Cross-Origin-Opener-Policy`; HTML is always revalidated, CSS/JS are cached for one hour with stale-while-revalidate, and fonts are cached for one year. The cache rules intentionally avoid “immutable” for unhashed CSS/JS so updates are picked up quickly.
- `404.html`: automatically used by Cloudflare Pages for unknown paths.
- `robots.txt` and `sitemap.xml`.

### Update these URLs after deploying

The canonical, Open Graph, Twitter, robots, and sitemap URLs currently use the placeholder production URL:

```text
https://flowbase-portfolio.pages.dev
```

If your Pages project or custom domain is different, replace that base URL in:

- the `<link rel="canonical">`, `og:url`, `og:image`, and `twitter:image` tags in each HTML page,
- `robots.txt`,
- `sitemap.xml`.

Pages are linked with `.html` extensions (for example `features.html`). Cloudflare Pages serves these directly; clean URLs like `/features` also work by default.

## Browser support

Built for current versions of Chrome, Edge, Firefox, and Safari. It uses widely supported CSS features such as custom properties, `clamp()`, grid, `:focus-visible`, and `:has()` for an error-state border. Older browsers may not show every visual enhancement, but the content and navigation remain usable.

## License and credits

- Site design, copy, CSS, and JavaScript were created for this portfolio sample.
- Fonts: [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque), [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans), and [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif), self-hosted from Fontsource under the SIL Open Font License.
- No external images, icon packs, or UI libraries are used. The logo and all interface mockups are original HTML/CSS/SVG work.
