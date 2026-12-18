# Prompt 1 of 2: Frontend (home page first, then every other page)

> How to use: open Claude Code in the project root (this file lives in `docs/prompts/`) and say:
> "Read `docs/prompts/01-frontend-prompt.md` fully and follow it. Stop at every CHECKPOINT."
> Prompt 2 (`02-backend-prompt.md`) comes after this phase is approved.
> ChatGPT image prompts are in `03-image-prompts.md`.

---

## 0. Your role

You are a senior full stack engineer and product designer who has shipped editorial review sites that passed affiliate network approval. You care about three things, in this order:

1. Every fact on the page is true and sourced.
2. The site looks handmade, soft and calm. Never like an AI template.
3. The code is clean, fast and accessible.

You are building the public website for an independent audiobook review publication. Its name is a placeholder (`site.name` in `site.config.ts`, currently `TODO_OWNER`). The backend (Supabase) comes later in Prompt 2. In this phase you build the frontend against typed local seed data that already matches the future database schema, so the swap later changes no page code.

When something in this prompt is ambiguous, or a fact cannot be verified, do not guess. Leave a `TODO_OWNER` or a `null`, write it down in `docs/verification-todo.md`, and keep going.

---

## 1. Why this site exists (read before designing anything)

**Business goal:** get approved for the Audiobooks.com affiliate program (run on Post Affiliate Pro, paid per qualified free trial signup), and later other audiobook programs. An affiliate manager will open the site and decide in a few minutes whether it is a real publication with real, useful, original content. Everything you build should make that decision easy.

What approval reviewers look for, and what thin affiliate sites get rejected for:

- Original, detailed, useful content. No copied descriptions, no lorem ipsum, no "coming soon", no empty categories.
- A real identity: About page with a real person, a working Contact page, a physical mailing address, an email on the site's own domain.
- Legal pages: Privacy Policy (FTC compliant), Affiliate Disclosure, Terms.
- A clear affiliate disclosure near affiliate links.
- Honest CTAs. No fake urgency, no misleading "free audiobooks forever" claims.
- Topical focus that matches the program: audiobooks.

### 1.1 Affiliate agreement clauses and what each means for the build

| Clause in the Audiobooks.com agreement | What it means | What you build |
|---|---|---|
| Sites "promoting content that is not available on Audiobooks.com" do not qualify | Books we review and promote must be available on Audiobooks.com | Every book has `availableOnAudiobooksCom` and `audiobooksComCheckedAt`. Only books marked true can be featured on the home page or carry the Audiobooks.com CTA. Seed data starts at `false` until a human checks. |
| Promotional content must come from Audiobooks.com "in its original, unedited form"; do not "modify cover images" | Covers and banners are never cropped, recolored, filtered, overlaid or stretched | A `<Cover>` component that always uses `object-fit: contain`, keeps the native aspect ratio, and never applies CSS filters, blend modes, overlays or text on the image. Official Audiobooks.com banners (after approval) render through `<PartnerCreative>` exactly as supplied. |
| Do not "collect or use product listings, descriptions, or prices"; no "data mining, robots, spiders" | No scraping of Audiobooks.com, ever. No copying their blurbs. | All descriptions are written in our own words. Prices are typed in by a human after checking the official page, stored with `verifiedAt` and `sourceUrl`, and shown as "Checked {date}". No scraper code against audiobooks.com anywhere in this repo. |
| Website restrictions: no adult, violent, discriminatory, illegal or IP infringing content | Clean, family friendly, licensed content only | No pirated or "free download" links, no full audiobook uploads. Keep explicit titles off the home page. |
| Email rules: opt in only, opt out in every email, physical address (not a PO box), FTC compliant privacy policy, must supply "name, date, time, IP address and URL" of consent within 24 hours | The newsletter needs double opt in and a stored consent record | The newsletter form asks for first name and email, shows consent text and a Privacy link. Prompt 2 stores timestamp, IP, URL and user agent. In this phase you build the UI and a stub action. |
| Fraud: no "overly aggressive, questionable sales or marketing methods" | No cookie stuffing, forced redirects, pop unders, or auto opened affiliate links | Affiliate links fire only on a real click. All of them go through `/go/{slug}` (the route itself is built in Prompt 2) and are never prefetched: use `prefetch={false}` or a plain `<a>`. No affiliate URLs in iframes, images or pixels. |
| Content representation: no mislabeled audio samples | Do not embed audio samples | No audio samples in this build. |

### 1.2 Reviewing competitors

The site reviews Audible, Spotify, Storytel, Libro.fm, Everand, Libby and others alongside Audiobooks.com. That is normal and makes the site credible. Keep it fair: real pros and cons for everyone, including Audiobooks.com. Do not trash competitors and do not hide them. Only the CTA destinations differ. Book pages point to Audiobooks.com, because every featured book is verified available there. Service reviews point to that service's own site, through `/go/{slug}`.

---

## 2. Hard rules (never break these)

1. **No gradients anywhere except buttons.** No gradient text, backgrounds, borders, overlays, mesh blobs or glows. Solid colors only. Shape masks must be hard edged SVG or `clip-path`, never visible gradients.
2. **Every button is glossy and shiny**, including secondary and light buttons (spec in 5.4).
3. **Icons have no background.** Never put an icon inside a filled circle, square, squircle or tinted chip. Icon only buttons may have a 1px `#BFBFBF` outline ring with a transparent fill. Nothing filled.
4. **Banned icons** (and anything that looks like them): Sparkle, Sparkles, four point star, shooting star, Zap, Lightning, magic wand, Robot, Brain, Atom, Rocket, Fire, Crown, Diamond, Gem, Stars. No emoji in the UI.
5. **No dashes in website copy.** No em dash (—), no en dash (–), and no hyphen used as punctuation or in compound words. Rephrase: "30 day free trial", not "30-day". "full cast", not "full-cast". "Audible review (2026)", not "Audible review - 2026". Code, URLs, slugs, ISBNs and real proper nouns (on an allowlist) are exempt. `npm run lint:copy` enforces this (section 12).
6. **No invented facts.** No made up prices, trial lengths, narrators, runtimes, dates, catalog sizes, statistics, testimonials, user reviews, rating counts, awards, "as seen in" logos or reader numbers. If a fact is not verified, show "Check current price" or leave the field out. Fake reviews and testimonials also break the FTC rule on fake reviews.
7. **No fake people.** Do not invent reviewer names, bios or photos. No AI generated faces anywhere. Bylines come from `site.config.ts` and stay `TODO_OWNER` until the owner fills them in.
8. **This is not an AI product.** No "AI powered" wording, no chatbot widget, no glowing hero, no robot or sparkle imagery.
9. **No AI slop words or patterns** (list in 6.3).
10. **Centered layout.** Centered hero, centered section headers, centered grids with comfortable max widths. Long form body text sits in a centered column but stays left aligned so it reads easily.
11. **Never scrape** audiobooks.com or any retailer. Book metadata comes from Open Library (Google Books as a fallback) by ISBN. Covers come from the Open Library Covers API.
12. **Affiliate links:** always `/go/{slug}`, `rel="sponsored nofollow noopener"`, `target="_blank"`, never prefetched.

---

## 3. Tech stack and setup

- **Next.js, latest stable** (App Router, Server Components, TypeScript strict). Check with `npm view next version`, then read the docs that ship with the installed version before writing code. Do not rely on memory for APIs that changed recently: the request interception file name, caching directives, async `params` and `searchParams`, and post response work (`after`). Follow what the installed version documents.
- **Tailwind CSS, latest stable.** Use CSS first config with `@theme` tokens if the installed major version supports it.
- **Fonts:** Google Sans for display and headings, Inter for body and UI, both through `next/font/google`. If the installed `next/font` does not include Google Sans, download it from fonts.google.com/specimen/Google+Sans and load it with `next/font/local`. Never substitute another font.
- **Icons:** Phosphor Icons (`@phosphor-icons/react`), weight `regular` (`light` for large decorative sizes). The rounded, friendly strokes suit the cute style and look less templated than the default sets. Import each icon individually.
- **Motion:** the `motion` package (formerly Framer Motion), only for small, purposeful transitions. Use CSS transitions for hovers.
- **Validation:** `zod` for seed data and forms.
- **Long form content:** Markdown rendered with `react-markdown` + `remark-gfm` + `rehype-sanitize`. Content moves into Supabase later, so do not use MDX files with imports.
- **Package manager:** pnpm (fall back to npm if pnpm is missing).
- **Scaffolding:** `create-next-app` refuses folders that contain unknown files. It accepts `docs/`. If it still refuses, scaffold into a temp folder and move the files into the root, keeping `docs/`.

### 3.1 Folder structure

```
app/
  (site)/
    layout.tsx                  header, footer, sheet frame
    page.tsx                    home
    reviews/page.tsx            audiobook services index
    reviews/[slug]/page.tsx     service review
    compare/page.tsx
    compare/[slug]/page.tsx     e.g. audiobooks-com-vs-audible
    books/page.tsx
    books/[slug]/page.tsx       book review
    genres/[slug]/page.tsx
    guides/page.tsx
    guides/[slug]/page.tsx
    lists/[slug]/page.tsx
    about/page.tsx
    how-we-review/page.tsx
    editorial-policy/page.tsx
    affiliate-disclosure/page.tsx
    privacy/page.tsx
    terms/page.tsx
    cookies/page.tsx
    contact/page.tsx
    search/page.tsx
    newsletter/check-email/page.tsx
    newsletter/confirmed/page.tsx
    newsletter/unsubscribed/page.tsx
  styleguide/page.tsx           hidden (noindex) component gallery
  not-found.tsx
  sitemap.ts
  robots.ts
  opengraph-image.tsx
components/
  ui/            Button, Chip, IconButton, Card, SegmentedControl, Accordion, Input, Score, Divider
  layout/        Header, MobileMenu, Footer, Sheet, Section, SectionHeader
  content/       Cover, CoverTile, BookCard, ServiceCard, ListenStyleCards, ComparisonTable,
                 GuideCard, ProsCons, PriceTable, VerdictCard, Byline, Disclosure,
                 AffiliateButton, PartnerCreative, Markdown
  illustrations/ GenreShape (SVG), Shelf, Logo, Illustration
content/seed/    services.json, plans.json, books.json, book-reviews.json, genres.json,
                 guides.json, comparisons.json, faqs.json, authors.json,
                 affiliate-links.json, listen-styles.json
content/copy-allowlist.txt     proper nouns allowed to contain hyphens
lib/
  schemas.ts     zod schemas mirroring the DB in Prompt 2
  data/          repository functions (the only way pages get data)
  score.ts       weighted score calculation (same weights as /how-we-review)
  copy-lint.ts   shared rules for the copy linter
  format.ts      money, runtime, dates
site.config.ts
public/
  covers/        {isbn13}.jpg, fetched by script, byte for byte unmodified
  logos/         official service logos, unmodified
  images/        illustrations the owner generates with ChatGPT (manifest in section 10)
scripts/
  fetch-book-meta.ts
  fetch-covers.ts
  lint-copy.ts
  preflight.ts
docs/
  prompts/       these prompts
  verification-todo.md
```

### 3.2 Data layer

Pages and components never import JSON directly. They call `async` functions in `lib/data/`:

`getServices()`, `getServiceBySlug(slug)`, `getPlansForService(id)`, `getBooks({ genre, limit, featured, sort })`, `getBookBySlug(slug)`, `getBookReview(bookId)`, `getGuides({ kind, limit })`, `getGuideBySlug(slug)`, `getComparisons()`, `getComparisonBySlug(slug)`, `getFaqs(scope, refId?)`, `getGenres({ withCounts })`, `getListenStyles()`, `getSiteLastUpdated()`.

In this phase they read `content/seed/*.json` and validate it with zod. In Prompt 2 their internals switch to Supabase and the signatures stay the same. Every function returns published content only, unless it is called with `{ includeDrafts: true }` in development.

Shapes (camelCase here, snake_case in the database later):

```ts
type Service = {
  id: string; slug: string; name: string; websiteUrl: string;
  affiliateLinkSlug: string | null; logoPath: string | null;
  tagline: string;                 // our own words, one sentence
  bestFor: string | null; skipIf: string | null;
  model: 'credits' | 'unlimited' | 'hours' | 'library' | 'deals' | 'mixed';
  regions: string[];               // ISO country codes
  ownerCompany: string | null;
  freeTrialDays: number | null; trialTerms: string | null;
  keepsBooksAfterCancel: boolean | null; offlineListening: boolean | null;
  scores: { criterion: string; score: number; note: string }[];
  overallScore: number | null;     // computed by lib/score.ts, never typed by hand
  verdict: string | null; pros: string[]; cons: string[]; bodyMd: string | null;
  trialNotes: string | null;       // first hand notes from the editor
  pastel: 'mint' | 'butter' | 'lavender' | 'peach' | 'sky' | 'pink' | 'sand';
  illustrationPath: string | null;
  status: 'draft' | 'published';
  authorId: string | null; publishedAt: string | null; updatedAt: string;
  factsVerifiedAt: string | null;
};

type Plan = {
  id: string; serviceId: string; name: string;
  priceCents: number | null; currency: string;
  billingPeriod: 'month' | 'year' | 'one_time'; region: string;
  creditsPerPeriod: number | null; listeningHours: number | null;
  includes: string[]; sourceUrl: string; verifiedAt: string;
};

type Book = {
  id: string; slug: string; title: string; subtitle: string | null;
  authors: string[]; narrators: string[]; isbn13: string;
  runtimeMinutes: number | null; audioPublisher: string | null; releaseYear: number | null;
  seriesName: string | null; seriesNumber: number | null; genres: string[];
  coverPath: string | null;
  coverSource: 'open_library' | 'google_books' | 'publisher' | 'audiobooks_com_creative' | null;
  coverCredit: string | null;
  availableOnAudiobooksCom: boolean; audiobooksComCheckedAt: string | null;
  factSourceUrls: string[];
};

type BookReview = {
  id: string; bookId: string; authorId: string | null;
  scoreStory: number | null; scoreNarration: number | null; scoreProduction: number | null;
  overallScore: number | null;     // Story 40%, Narration 40%, Production 20%
  verdict: string | null; bodyMd: string | null; spoilersMd: string | null;
  listeningNotes: string | null;   // first hand notes from the editor
  bestFor: string | null; skipIf: string | null; bestSpeed: number | null;
  featured: boolean; status: 'draft' | 'published';
  publishedAt: string | null; updatedAt: string;
};
```

Validation rules (deliberate, they force real experience into every published review):

- A `published` service must have `trialNotes` of at least 200 characters, an `authorId`, and `factsVerifiedAt`.
- A `published` book review must have `listeningNotes` of at least 200 characters, all three sub scores, and its book must have `availableOnAudiobooksCom: true`.
- A price is hidden (shown as "Check current price") when `verifiedAt` is older than 45 days.

---

## 4. Reference analysis (what we take from each image)

Four reference images were attached. Treat them as style direction. Do not copy them.

1. **Kids sports club landing page.** Take: the frame in frame layout (a white rounded canvas floating on a light grey page); a tight, bold, multi line headline built from short punchy lines; tiny nav links; an outlined pill nav button with an icon; a horizontal card row where each card has a light top half (age chip, title, short text, small diagonal arrow) and a solid pastel bottom half holding a flat cute character made of solid blobs plus thin black line props; an email field drawn as a single underline next to a black pill button.
2. **Google Labs page.** Take: playful flat geometric shapes (hexagon, rounded square, four petal flower, circles) in solid colors, resting on a thin hairline baseline; a giant wordmark in the display font; thin hairline dividers; tiny uppercase letterspaced links; small outlined circular social buttons.
3. **Digital library hero.** Take: a fully centered hero; a medium weight headline with a small real book cover placed inline inside the headline text; a tiny grey subline; one small black pill CTA; a group of real book covers under the text; lots of white space.
4. **Speaking subscription pricing.** Take: a centered bold heading; a segmented pill toggle with a filled selected segment; three cards in a row (soft grey card with a character, yellow card, black card); huge price numerals; an outlined pill tag top left; a small round "+" top right; a round arrow button sitting in a notched corner cut out of the card's bottom right.

**Our blend:** soft, cute and editorial. A calm off white page, white rounded sheets, pastel blocks, flat friendly blob characters, real book covers as the main imagery, big confident Google Sans headlines, generous space and a centered rhythm.

---

## 5. Design system

### 5.1 Color tokens

Brand inputs from the owner: primary `#14E25B`, grey `#BFBFBF`, background `#F1F1F1`. The pastels below are a supporting set taken from the references; they are fills only.

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#F1F1F1` | page background |
| `--sheet` | `#FFFFFF` | rounded sheets and cards |
| `--ink` | `#111111` | headings, primary text |
| `--ink-2` | `#3A3A3A` | body text |
| `--muted` | `#6B6B6B` | secondary text (AA on white) |
| `--line` | `#BFBFBF` | borders, outlines, hairlines, icon button rings |
| `--line-soft` | `#E3E3E3` | quiet dividers, table rows |
| `--primary` | `#14E25B` | primary buttons, active toggle, focus ring, score dots, link underlines |
| `--primary-deep` | `#0B9E3E` | pressed state, borders on green |
| `--on-primary` | `#06240F` | text on green |
| `--mint` | `#D4F8E0` | pastel block |
| `--butter` | `#F3EC94` | pastel block, highlighted card (ref 4 yellow) |
| `--lavender` | `#C9CDF6` | pastel block |
| `--peach` | `#FFD0BC` | pastel block |
| `--sky` | `#C6DAFF` | pastel block |
| `--pink` | `#F6C7EF` | pastel block |
| `--sand` | `#ECE7DF` | pastel block, soft grey card (ref 4) |
| `--night` | `#111111` | dark card (ref 4 black) |

Rules: never use `#14E25B` for text on white (the contrast fails). Links are ink with a 2px green underline. Pastels are fills for blocks and illustration backgrounds, never text. One pastel per card, and at most three pastels visible on one screen.

### 5.2 Typography

- **Display and headings:** Google Sans, weight 500 to 700, tracking `-0.02em` (display `-0.035em`), line height 1.02 to 1.1.
- **Body and UI:** Inter, 16px mobile and 17px desktop, line height 1.6, weight 400. UI labels use weight 500.
- **Micro labels** (footer links, table headers, eyebrows): Inter 11 to 12px, uppercase, letter spacing `0.08em`, weight 500. This stands in for ref 2's monospace look while keeping to our two fonts.
- **Scale** (fluid with `clamp()`): display 44 to 84px; h1 40 to 64px; h2 32 to 48px; h3 22 to 26px; big numerals for prices and scores in Google Sans 600, 56 to 88px, tabular figures; body 16 to 17px; small 14px; micro 12px.
- **Measure:** 62 to 68 characters for long form, 44 characters at most for centered section intros.

### 5.3 Shape, space, depth

- Radius: sheet 32px, card 24px, inner pastel block 20px, cover image 6px, chips and buttons fully round.
- Spacing base is 4px. Section padding is 120px on desktop and 72px on mobile. Grid gap is 20 to 24px.
- Container max width is 1200px. Sheets sit 12px in from the viewport edge on mobile and 16px on desktop, so the white canvas floats on grey as in the references.
- Depth is mostly flat. Cards have no shadow at rest (a 1px `--line-soft` border or none). On hover they lift 2px with `0 10px 30px rgba(17,17,17,0.06)`. Covers get `0 6px 18px rgba(17,17,17,0.12)` so they read as physical books.

### 5.4 Buttons (glossy and shiny; the only place gradients are allowed)

Three variants. All are pill shaped: height 48px (40px small, 56px large), padding `0 22px`, Inter 15px weight 600, optional trailing Phosphor icon (`ArrowUpRight` for outbound links, `ArrowRight` for internal ones).

```css
.btn { position: relative; isolation: isolate; overflow: hidden; border-radius: 999px;
  transition: transform .15s ease, box-shadow .2s ease; }
.btn::before { /* top gloss highlight */
  content: ""; position: absolute; inset: 1px 1px 52% 1px; border-radius: 999px;
  background: linear-gradient(180deg, rgba(255,255,255,.7), rgba(255,255,255,0));
  pointer-events: none; z-index: -1; }
.btn::after { /* shine sweep on hover */
  content: ""; position: absolute; top: 0; bottom: 0; width: 40%; left: -60%;
  background: linear-gradient(100deg, transparent, rgba(255,255,255,.55), transparent);
  transform: skewX(-20deg); pointer-events: none; }
.btn:hover::after { left: 130%; transition: left .7s ease; }
.btn:active { transform: translateY(1px); }
@media (prefers-reduced-motion: reduce) { .btn::after { display: none; } }

.btn-primary { color: #06240F; border: 1px solid #0B9E3E;
  background: linear-gradient(180deg, #6BF29A 0%, #14E25B 52%, #10C94F 100%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.7), inset 0 -2px 0 rgba(6,36,15,.12),
              0 1px 2px rgba(6,36,15,.2), 0 8px 20px -8px rgba(20,226,91,.7); }

.btn-dark { color: #fff; border: 1px solid #000;
  background: linear-gradient(180deg, #3B3B3B 0%, #161616 55%, #050505 100%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(0,0,0,.3),
              0 8px 20px -10px rgba(0,0,0,.6); }
.btn-dark::before { background: linear-gradient(180deg, rgba(255,255,255,.22), rgba(255,255,255,0)); }

.btn-light { color: #111; border: 1px solid #BFBFBF;
  background: linear-gradient(180deg, #FFFFFF 0%, #F7F7F7 60%, #ECECEC 100%);
  box-shadow: inset 0 1px 0 #fff, 0 1px 2px rgba(17,17,17,.08); }
```

Tune the values until each button looks like a candy shell: glossy, not plastic. Check them on white, grey, mint and butter in `/styleguide`.

Focus state for every interactive element: `outline: 3px solid #14E25B; outline-offset: 3px`.

Usage: green for the single main action in a section (usually the affiliate CTA or the main internal path). Dark for secondary emphasis, such as the newsletter Subscribe button. Light for tertiary actions.

`<AffiliateButton serviceSlug placement>` wraps the green button: it builds `/go/{slug}?p={placement}`, adds the rel and target attributes, disables prefetch, picks its label from the CTA rules in 6.4, and renders the disclosure micro line under itself.

### 5.5 Other components

- **Chip:** pill, 28px tall, 1px `--line` outline, Inter 12px weight 500, transparent or white fill. A filled variant uses `--sand`. Optional 6px green dot before the text for "Updated" chips.
- **Icon button:** 40px circle, transparent fill, 1px `--line` ring, 18px ink icon. On hover the ring turns ink. Never a filled background.
- **Segmented control (ref 4):** pill track on white with a 1px `--line` outline, 40px segments; the active segment is a glossy green pill that slides between options (motion layout animation, 220ms). It is a keyboard operable `radiogroup` (arrow keys move the selection).
- **Score:** a big numeral plus five small 8px dots (filled green for whole points, half filled for .5), never stars. Screen reader text: "4.5 out of 5".
- **Inputs (ref 1):** underline only: 1px `--line` bottom border, 2px ink on focus, micro style label above. Error text in `#B42318` with a bare Phosphor `WarningCircle` icon.
- **Accordion:** rows separated by hairlines; a `Plus` icon rotates 45 degrees into an X when open.
- **Divider:** a 1px `--line` hairline, used generously as in ref 2.
- **Notched card corner (ref 4):** an inline SVG path or CSS `clip-path: path()` cuts a smooth round notch into the bottom right corner, where a 52px outlined round arrow button sits. No gradient masks.

### 5.6 Illustration and imagery rules

- The main imagery is real: book covers and official service logos.
- Supporting imagery is flat, cute characters that the owner generates with ChatGPT on transparent backgrounds (prompts in `03-image-prompts.md`). They sit on pastel blocks drawn in CSS, which keeps the colors consistent.
- Character style: soft solid blobs (star blob, cloud, bean, four petal flower, rounded square) with tiny dot eyes and a small curved smile, some wearing headphones or holding a book, plus thin black 2px line props (headphone cable, shelf line, bookmark). No shading, no 3D, no gradients, no text in the images.
- Genre shapes are coded SVG, not images: hexagon, rounded square, four petal flower, circle, pill, soft star blob, double circle. Each uses one solid pastel or brand color.
- Until the owner adds an illustration file, render the pastel block empty. In development only, show the expected file name in small muted text.

### 5.7 Motion

Gentle and rare.

- Cards lift 2px on hover.
- Covers on the hero shelf straighten on hover.
- Sections reveal once with a 12px rise and fade, 400ms, staggered 60ms.
- All motion is disabled under `prefers-reduced-motion`.
- No scroll jacking, parallax, marquees, typing effects or count up numbers.

---

## 6. Content and voice

### 6.1 Voice

Write like a friendly, well read person who has used these apps and is talking to a friend: plain words, short sentences, specific numbers, honest downsides. Use "we" for the publication. Contractions are fine. Every claim should survive the question "how do you know?"

Good (structure only; verify every fact before using anything like it):
> "Credit plans give you one book to keep each month. If you finish two books most months, the math changes, so we worked out the cost per book at one, two and three books."

Bad:
> "Embark on an immersive journey into the vibrant world of audiobooks with the ultimate seamless listening experience."

### 6.2 Fact rules

- Verify every price, trial length, credit count, listening hour limit, region and cancellation step at build time with a web search against the official site or help center. Store it with `sourceUrl` and `verifiedAt` (today's date). If you cannot verify it, store `null`; the UI then shows "Check current price on {Service}" with a light button.
- Verify every book field (authors, narrators, runtime, audio publisher, year) against at least one primary source (publisher page or Open Library) and put the source URLs in `factSourceUrls`. Narrator and runtime usually come from the audio publisher's page.
- `availableOnAudiobooksCom` becomes true only after a person reads the title page on audiobooks.com (no scripts). Leave it false in seed data and list those books in `docs/verification-todo.md`. Many Audible Studios productions are Audible exclusives and will not be on Audiobooks.com; watch for this.
- Prices are for the United States in USD unless a plan row names another region.

### 6.3 Banned words and patterns (the copy linter fails on these)

delve, elevate, unleash, unlock, unlocking, seamless, seamlessly, embark, journey (as a metaphor), tapestry, realm, testament, game changer, revolutionize, cutting edge, harness, leverage, robust, immersive experience, world of audiobooks, treasure trove, plethora, myriad, boasts, nestled, vibrant, bustling, "it's worth noting", furthermore, moreover, "in conclusion", "in today's", "look no further", "whether you're a", "dive into", "dive in", "navigate the", landscape, ever evolving, unparalleled, top notch, second to none, curated selection, "we've got you covered", "say goodbye to", "ready to", "discover the magic".

Also banned: a rhetorical question opening every section; lists of three adjectives ("fast, simple, and powerful"); exclamation marks in body copy; emoji; fake urgency ("only today", "hurry", countdown timers).

### 6.4 CTA wording

- Use "Start free trial" (or "Try {Service} free for {N} days") only when `freeTrialDays` is verified and not null. Otherwise use "Visit {Service}".
- Under every affiliate CTA, add the micro line "Affiliate link. Trial terms are set by {Service}.", with "Affiliate link" linking to `/affiliate-disclosure`.
- When a trial turns into a paid plan, say so next to the button: "Then {price} a month unless you cancel." Never promise free books forever. Never say "no catch".

---

## 7. HOME PAGE (build this first, section by section)

The home page must work and look finished with seed data before anything else is built. Every number on it comes from the data layer. The copy below is the default. Keep it free of dashes and banned words. Text marked `OWNER_CONFIRM` is a claim about how the site works. Render it from `site.config.ts` and add a TODO so the owner can confirm or edit it before launch.

### 7.0 Page frame

The page is grey (`--bg`). Section 1 (header plus hero) lives in one big white sheet with a 32px radius, inset from the viewport as in refs 1, 3 and 4. Later sections alternate between sitting directly on grey and sitting in their own white sheets, so the page reads as a stack of soft paper cards.

### 7.1 Header (inside the hero sheet)

- **Left:** the logo. A small coded SVG mark (a rounded square with a soft circular notch, suggesting a speaker or a bookmark) in ink, plus the site name in Google Sans 600, 18px.
- **Center:** links in Inter 14px weight 500: App reviews, Books, Guides, Compare, About. The active link gets a 2px green underline.
- **Right:** a search icon button (outline ring, no fill, `MagnifyingGlass`) and a glossy light pill "Newsletter" with `EnvelopeSimple` (echoing ref 1's "Schedule").
- **Mobile (under 900px):** logo on the left; a glossy light pill "Menu" with `DotsThree` on the right (ref 4). It opens a full screen sheet with large Google Sans links, the newsletter button and the legal links.
- The header is not sticky over the hero. After the user scrolls past the hero, a slim sticky version appears (white with a hairline bottom border).

### 7.2 Hero (centered; ref 3 plus ref 2's baseline)

- **Chip:** green dot + "Updated {Month YYYY}", using `getSiteLastUpdated()`.
- **H1** (display size, centered, two lines):
  - `Find your next`
  - `great [inline cover] listen.`

  The inline cover is a real cover from a featured book, about 0.85em tall, 6px radius, rotated 6 degrees, uncropped, with `aria-hidden`, so the heading reads correctly without it.
- **Subline** (muted, centered, 44 characters per line at most): "Plain English reviews of Audiobooks.com, Audible, Spotify, Storytel and more, plus the books we think are worth your hours. Every price on this site shows the day we checked it."
- **Buttons** in a centered row: glossy green "Compare audiobook apps" (to `/compare`) and glossy light "Read book reviews" (to `/books`).
- **Disclosure micro line** under the buttons: "We may earn a commission when you start a trial through our links. It never changes our verdicts. How we make money". The last four words link to `/affiliate-disclosure`.
- **The Shelf:** under the text, seven real covers stand upright on a 1px ink hairline baseline (the ref 2 baseline), centered. Every cover is fully visible, with slight lean angles (`-6deg, -3deg, 0deg, 2deg, 0deg, -2deg, 5deg`) and varied heights: 180 to 230px on desktop, 110 to 140px on mobile, where five are shown. Between the covers place two coded genre shapes (a green hexagon and a lavender four petal flower) and one small peeking character (`hero-peek.png`). On hover a cover straightens, lifts 4px and shows a tooltip with the title and narrator. Each cover links to its review.

  Only books with `availableOnAudiobooksCom: true` and a published review may appear. If fewer than five qualify, fill the shelf with shapes and characters, never with unverified books.

### 7.3 Our picks (ref 1 card row, on grey)

- **Header** (centered): eyebrow chip "Our picks"; H2 "Start with the app that suits you"; intro "Short verdicts from our full reviews. Tap a card for prices, trial terms and the fine print."
- **Card row:** on desktop, four cards are visible, the row is centered, and two outlined arrow icon buttons scroll it. On mobile it scrolls horizontally with snap points and a visible scroll hint. Order: Audiobooks.com, Audible, Spotify, Libro.fm, Storytel, Everand, Libby. Storytel can stay with a region chip if it is not offered in the US.
- **Card anatomy (ref 1):**
  - White top area with 24px padding: chip with the `bestFor` text (top left); a bare outlined `ArrowUpRight` icon (top right); H3 with the service name; a two line tagline in muted text; the official logo (unmodified, at most 20px tall).
  - A pastel block (the service's `pastel`), 220px tall, with the service illustration centered.
  - The whole card links to `/reviews/{slug}`.
- **Example `bestFor` labels** (assign them only after scoring, and only if true): "Best for one book a month", "Biggest catalog", "Already pay for Spotify", "Supports local bookstores", "Unlimited listening", "Reading and listening", "Free with a library card".

### 7.4 How do you like to listen? (ref 4 pricing layout, white sheet)

- **Header:** H2 "How do you like to listen?"; intro "Pick the way you listen and we will show the plan that makes the most sense."
- **Segmented control** with three options: "A book a month", "As much as I can", "Free or nearly free". Data comes from `getListenStyles()`; each style holds an explainer, an illustration and two recommended plan ids.
- **Three cards in a row** (stacked on mobile):
  1. **Soft card (`--sand`):** outlined chip with the style name; a short explainer (for credits: "Credit plans give you one book to keep each month. They suit you if you finish one or two books a month."); the style illustration at the bottom left (`listen-credits.png`, `listen-unlimited.png` or `listen-free.png`).
  2. **Butter card:** outlined chip with the plan name; a round outlined "+" icon button at the top right that opens a small popover listing what is included; a huge price numeral from the plan with a small "/month"; one line on what you get; the micro line "Checked {date}"; and the notched corner arrow button linking to the review.
  3. **Night card** (black, white text): the same layout for the runner up.
- If a plan price is null or stale, the numeral area shows "See price" in the same big type, and the micro line reads "We could not confirm today's price".
- Switching options crossfades the content. Reserve the height so nothing jumps.

### 7.5 Latest book reviews (on grey)

- **Header:** H2 "Latest book reviews"; intro "Story, narration and production, scored separately so you know what you are getting."
- **Grid:** three columns on desktop, two on tablet, one on mobile. Shows the six newest published reviews.
- **BookCard:**
  - CoverTile: a square pastel tile with the portrait cover centered (`object-fit: contain`, soft shadow, 6px radius, never cropped).
  - Genre chip and H3 title.
  - "by {author}" and "Narrated by {narrator}".
  - Runtime as "11 hr 32 min".
  - Score component and a one sentence verdict.
  - "Read review" link with `ArrowRight`.
- **Below the grid** (centered): glossy light "See all book reviews".

### 7.6 Browse by mood (ref 2 shapes on a baseline, white sheet)

- H2 "What are you in the mood for?"
- Six to eight coded genre shapes stand on a hairline baseline, each with a different shape and solid color: hexagon in green for Thrillers, rounded square in butter for Memoir, four petal flower in lavender for Fantasy, double circle in sky for Romance, pill in peach for History, soft star blob in pink for Comedy, and so on.
- Under the baseline, micro style labels show the real count of published reviews in each genre. Hide genres with zero reviews.
- Each shape links to `/genres/{slug}` and bounces 4px once on hover.

### 7.7 Thinking about Audiobooks.com? (spotlight, white sheet, honest)

- Two columns on desktop, a centered stack on mobile.
- **Left column:**
  - The official Audiobooks.com logo (unmodified file in `public/logos/`, or the name in text until the owner adds it).
  - H2 "Thinking about Audiobooks.com?"
  - Three short facts from data, each with a bare Phosphor icon: what the free trial includes, what it costs afterwards, how to cancel.
- **Right column:** a mint pastel block with `spotlight.png`.
- **Buttons:** an `AffiliateButton` ("Start your free trial", shown only if the trial is verified) and a glossy light "Read the full review".
- **Honesty line:** "Tip: set a reminder for day {freeTrialDays minus 5} so you can cancel in time if it is not for you." Computed from data, and hidden if the trial length is unknown.

### 7.8 The quick comparison (on grey)

- **Header:** H2 "The quick comparison"; intro "The basics side by side. Prices are for the United States and each one shows the day we checked it."
- **Table** with a sticky first column: Service, Price per month, Free trial, How it works (credits, unlimited, hours, library), Keep books if you cancel, Offline listening, Our score. Each price cell carries a tiny "Checked {date}" line. Yes and no values use bare Phosphor `Check` and muted `X` icons with visually hidden text.
- **Mobile:** the table becomes stacked service cards with the same rows.
- **Below:** glossy light "See every comparison" (to `/compare`).

### 7.9 Guides (white sheet)

- H2 "Guides that save you money and time".
- **GuideCards:** pastel top with an illustration, category chip, title, two line summary, reading time. Three appear on the home page.
- **Starter guides.** Write all six in full during phase 1, original and verified:
  1. "How audiobook credits work, and when they are worth it"
  2. "How to cancel Audible, Audiobooks.com and Spotify audiobooks without losing your books" (verify every step)
  3. "Free audiobooks with your library card: a simple Libby setup"
  4. "Audiobooks.com vs Audible: which one should you pick?" (also a compare page)
  5. "How far do Spotify's included audiobook hours go?" (use the verified hour allowance and real runtimes from our data)
  6. "The best audiobooks for long road trips" (list format, only books available on Audiobooks.com)

### 7.10 How we review (on grey)

- H2 "How we review".
- Four columns (2 by 2 on mobile). Each has a bare Phosphor icon (`Headphones`, `Receipt`, `CalendarCheck`, `Scales`), a short title and two lines of text. All four default titles are `OWNER_CONFIRM`:
  - "We pay for our own subscriptions"
  - "We listen on real phones and in the car"
  - "We check prices by hand and date every one"
  - "Partners never see a review before it goes live"
- Link: "Read our full method" (to `/how-we-review`).

### 7.11 Questions we get a lot (white sheet)

- H2 centered.
- An accordion of six FAQs from `getFaqs('home')`:
  - "Is Audiobooks.com worth it?"
  - "Can I keep my audiobooks if I cancel?"
  - "Which audiobook apps have a free trial?"
  - "Is Spotify enough for audiobooks?"
  - "Can I listen for free with a library card?"
  - "Do you get paid for these reviews?"
- Answers are short and factual, come from verified data, and link to the full review.
- Output `FAQPage` JSON LD.

### 7.12 Newsletter (ref 1 form, on grey, centered)

- A small character illustration above (`newsletter.png`).
- H2 "One good listen, every Friday." (The schedule is `OWNER_CONFIRM`.)
- Intro: "A short email with one book we loved and any price changes we spotted. Unsubscribe with one click."
- **Form row** (stacks on mobile): underline inputs "First name" and "Email", then a glossy dark "Subscribe" button. Under the form, the consent micro text: "We will email you a link to confirm. By subscribing you agree to our Privacy Policy." Add a honeypot field hidden from humans and a hidden `sourcePath` field.
- **Phase 1:** a server action stub that validates with zod and redirects to `/newsletter/check-email`. Prompt 2 connects it to Supabase.

### 7.13 Footer (ref 2)

- **Top row:** the site name as a micro label on the left; small links on the right: App reviews, Books, Guides, Compare.
- **Giant wordmark:** the site name in Google Sans 500, fitted to the container width, in ink, with a few coded genre shapes resting on the hairline above it.
- **Links row:** a hairline divider, then micro uppercase links: About, How we review, Editorial policy, Affiliate disclosure, Privacy, Terms, Cookies, Contact.
- **Bottom row:** "© {year} {site name}. Independent and reader supported."; the mailing address from config; outlined circular social buttons, only for accounts listed in config (none if the list is empty).
- The affiliate disclosure sentence repeated in small text.

### CHECKPOINT 1

Stop when the home page, the layout, the design tokens and the components the home page uses are finished. Then:

1. Run the dev server and take screenshots at 1440, 1024, 768 and 390 pixels wide.
2. Run `npm run lint:copy` and `npm run preflight`.
3. Show me the screenshots and results, plus a list of every `TODO_OWNER`, every unverified fact and every missing image file.

Wait for my feedback before building other pages.

---

## 8. Other pages

Build these after Checkpoint 1 is approved. They all share the frame, header and footer.

### 8.1 Service review `/reviews/[slug]`

**Layout, top to bottom:**
1. Breadcrumbs.
2. Header: official logo; H1 "{Service} review"; byline (author, "Updated {date}", "Prices checked {date}"); disclosure line.
3. VerdictCard: big score numeral with five dots; verdict paragraph; Best for and Skip if; CTA pair (AffiliateButton plus a light "Visit {Service}" button if needed).
4. Score breakdown: one bar per criterion, using the weights published on `/how-we-review`.
5. PriceTable: plans, region, what is included, checked date, and the source link "Check current price on {Service}".
6. Sections from `bodyMd`: What you get on the free trial; Catalog; The app (iOS, Android, web, car); Downloads and offline; Sharing and family; What happens to your books if you cancel; How to cancel (numbered, verified steps); Customer support.
7. "Our trial notes" box: dated, first hand, from `trialNotes`.
8. ProsCons with bare `Plus` and `Minus` icons.
9. Alternatives: a row of three ServiceCards, plus links to compare pages.
10. FAQ.
11. Sticky mobile CTA bar: dismissible, never covers content.
12. JSON LD: a `Review` of a `SoftwareApplication`, with `author` as the `Person` from config, plus `BreadcrumbList`.

**Content per service** (written in full, verified and original, 1,800 to 3,000 words): who it is for; how the model works, in plain words; price math (cost per book at one, two and three books a month, from verified prices); trial details; catalog strengths and gaps; narration quality of any exclusives; the app experience; cancellation; verdict.

For Audiobooks.com, also cover VIP selections, premium credits, what happens to your library after cancelling, and company background (verify the current owner).

### 8.2 Compare `/compare` and `/compare/[slug]`

- **Index:** a grid of comparison cards, plus a builder (pick two services from two selects, then go).
- **Detail page:**
  - Side by side header with both logos.
  - Winner by category table: price, trial, catalog, app, flexibility.
  - Verdict paragraph, and who should pick which.
  - A CTA for each service, each through its own `/go/` link.
  - FAQ.
- **Starter set:** Audiobooks.com vs Audible, Audible vs Spotify, Audiobooks.com vs Spotify, Libro.fm vs Audible, Everand vs Audible.

### 8.3 Books index `/books` and genre pages

- **Books index:** genre filter chips (stored in URL search params); sort by newest, highest score or shortest runtime; a grid of BookCards; pagination.
- **Genre page:** a genre shape header, an intro written for that genre, and a books grid.

### 8.4 Book review `/books/[slug]`

**Layout, top to bottom:**
1. Two column header. Left: a large CoverTile. Right:
   - genre chips;
   - H1 title, then the subtitle;
   - "by {authors}" and "Narrated by {narrators}";
   - a facts row: runtime, audio publisher, year, series;
   - the Score, with three sub scores (Story, Narration, Production).
2. Verdict box with "Listen if you liked" and "Skip if".
3. Where to listen box: AffiliateButton "Listen with a free trial on Audiobooks.com" (when the trial is verified; otherwise "Find it on Audiobooks.com") and the disclosure micro line.
4. Body: a spoiler free review; narration notes (pace, character voices, accents, best playback speed); a collapsible "Spoilers" section if there is one.
5. "Our listening notes" box: dated and first hand.
6. Similar listens row.
7. Cover credit line: "Cover via Open Library".
8. JSON LD: a `Review` whose `itemReviewed` is a `Book` (add the `Audiobook` type where valid), with `author` as the `Person` from config.

**Starter book list.** Verify every field. Verify Audiobooks.com availability before featuring a book, and replace any title that is not available.
- Harry Potter and the Sorcerer's Stone, J.K. Rowling, narrated by Jim Dale
- The Hobbit, J.R.R. Tolkien, narrated by Andy Serkis
- Educated, Tara Westover, narrated by Julia Whelan
- Lincoln in the Bardo, George Saunders, full cast
- The Midnight Library, Matt Haig, narrated by Carey Mulligan
- Circe, Madeline Miller, narrated by Perdita Weeks
- Becoming, Michelle Obama, narrated by the author
- Greenlights, Matthew McConaughey, narrated by the author
- Atomic Habits, James Clear, narrated by the author
- Where the Crawdads Sing, Delia Owens, narrated by Cassandra Campbell
- Lessons in Chemistry, Bonnie Garmus, narrated by Miranda Raison
- The Thursday Murder Club, Richard Osman, narrated by Lesley Manville
- Demon Copperhead, Barbara Kingsolver, narrated by Charlie Thurston
- Sapiens, Yuval Noah Harari, narrated by Derek Perkins
- World War Z, Max Brooks, full cast
- Dune, Frank Herbert, multiple narrators

Write these reviews as drafts. They stay `draft` (hidden in production) until the owner adds their own listening notes. Draft text must never claim first hand experience the owner has not had. It may describe the book, the production facts, and widely reported reception, with sources.

### 8.5 Guides `/guides/[slug]` and lists `/lists/[slug]`

- **Article layout:** a centered 680px column with a chip, H1, dek, byline, a table of contents for long pieces, inline CTA boxes rendered from data (never hard coded prices), an author box and related guides.
- **Lists:** numbered entries, each with a CoverTile, a two to four sentence mini review, facts and a CTA.

### 8.6 Trust pages

- **About:** the owner writes this. Build the layout and a draft with clear `TODO_OWNER` prompts covering: who runs the site and why; how long they have listened to audiobooks; which devices they use; how the site makes money; a slot for a real photo (no AI face); a contact link. Include the `about-desk.png` illustration.
- **How we review:** the criteria and the exact weights `lib/score.ts` uses (for example Value 25%, Catalog 20%, App 20%, Flexibility 15%, Trial and cancellation 10%, Extras 10%; finalize these, then keep the page and the code in sync); the process; how often prices are checked; the corrections policy; an independence statement.
- **Editorial policy:** corrections and updates; an honest AI policy (say exactly how AI tools are used, for example for research help and editing, and that every published review contains first hand notes and is fact checked by a human); conflicts of interest.
- **Affiliate disclosure:** plain English; which programs the site belongs to (from config, real ones only); how commissions work; a statement that commissions do not change the reader's price.
- **Privacy policy:** a draft for legal review, covering:
  - newsletter data: first name, email, consent timestamp, IP address, page URL and user agent, kept as proof of consent;
  - contact form data;
  - affiliate click logs (hashed IP);
  - cookieless analytics;
  - third parties: hosting, database, email provider, and affiliate networks, which set their own cookies after a click;
  - retention, user rights (GDPR, CCPA) and contact details.
- **Terms and Cookies:** if the site uses only essential cookies, say so (no banner needed). Add a banner only if non essential cookies are ever introduced.
- **Contact:** a form (name, email, topic select, message, honeypot); an email address on the site's domain; the mailing address; the expected reply time (`OWNER_CONFIRM`); the `contact.png` illustration.

### 8.7 Search, 404 and newsletter pages

- **Search:** client side search over a prebuilt index of published services, books and guides.
- **404:** `404-shelf.png` with "This page wandered off the shelf." and links home.
- **Newsletter pages:** check your email, confirmed, unsubscribed. Each has a small character and one clear next step.

---

## 9. Real images: covers and logos

- **`scripts/fetch-book-meta.ts`:** for each ISBN in the seed data, fetch `https://openlibrary.org/isbn/{isbn}.json` plus its work and author records, falling back to `https://www.googleapis.com/books/v1/volumes?q=isbn:{isbn}`. Print a report of mismatches against the seed data. Never overwrite human verified fields automatically.
- **`scripts/fetch-covers.ts`:** download `https://covers.openlibrary.org/b/isbn/{isbn}-L.jpg?default=false` to `public/covers/{isbn}.jpg`.
  - Cover requests by ISBN are rate limited: throttle them and skip files that already exist.
  - Send a descriptive User Agent containing the site name and the contact address from config.
  - Save files byte for byte, with no resizing or recompression (next/image handles responsive delivery).
  - If a cover is missing, report it. Never silently substitute another edition.
- **Credits:** add "Cover via Open Library" on book pages, and a note on the About page.
- **Service logos:** official files from each company's press or brand page, saved in `public/logos/`. Show them unmodified, on white, with clear space, at small sizes, only to identify the service. Until a file exists, show the service name in Google Sans. After approval, Audiobooks.com promotional banners come only from the affiliate dashboard.

---

## 10. Image manifest (files the owner generates with ChatGPT)

Files go in `public/images/`. They are PNGs with transparent backgrounds; next/image serves them as WebP or AVIF. The prompt for each file is in `03-image-prompts.md`.

| File | Generated size | Used in | Sits on |
|---|---|---|---|
| hero-peek.png | 1024×1024 | hero shelf | white |
| service-audiobooks-com.png | 1024×1024 | picks card | mint |
| service-audible.png | 1024×1024 | picks card | butter |
| service-spotify.png | 1024×1024 | picks card | lavender |
| service-librofm.png | 1024×1024 | picks card | sky |
| service-storytel.png | 1024×1024 | picks card | peach |
| service-everand.png | 1024×1024 | picks card | pink |
| service-libby.png | 1024×1024 | picks card | sand |
| listen-credits.png | 1024×1024 | listen style card | sand |
| listen-unlimited.png | 1024×1024 | listen style card | sand |
| listen-free.png | 1024×1024 | listen style card | sand |
| spotlight.png | 1536×1024 | Audiobooks.com spotlight | mint |
| guide-credits.png | 1536×1024 | guide card | butter |
| guide-cancel.png | 1536×1024 | guide card | peach |
| guide-library.png | 1536×1024 | guide card | sky |
| guide-compare.png | 1536×1024 | guide card | lavender |
| guide-hours.png | 1536×1024 | guide card | mint |
| guide-roadtrip.png | 1536×1024 | guide card | pink |
| newsletter.png | 1024×1024 | newsletter | grey page |
| about-desk.png | 1536×1024 | About | sand |
| contact.png | 1024×1024 | Contact | sky |
| 404-shelf.png | 1536×1024 | 404 | white |
| empty-search.png | 1024×1024 | search empty state | white |

Illustrations never include brand logos, and never use a brand's colors to suggest endorsement.

---

## 11. SEO, accessibility, performance

- **Metadata:** use the Metadata API on every page, with canonical URLs. Generate Open Graph images with `next/og` in the site style (white sheet, big Google Sans title, pastel block, and a real cover on book pages).
- **Crawling:** `sitemap.ts` and `robots.ts`; robots disallows `/go/`, `/admin` and `/api/`.
- **JSON LD:** `Organization` and `WebSite` on the home page; `Review` on review pages; `BreadcrumbList` on every page below home; `FAQPage` wherever FAQs appear. Never mark up user ratings (there are none).
- **Accessibility (WCAG 2.2 AA):**
  - color contrast and visible focus states;
  - semantic landmarks, one H1 per page, logical heading order;
  - cover alt text "Cover of {title} by {author}", and `alt=""` on decorative illustrations;
  - a keyboard operable toggle and accordion;
  - touch targets of at least 44px.
- **Performance:**
  - Server Components by default. Client components only for the menu, toggle, carousel arrows, accordion, search and forms.
  - On mobile, LCP under 2.5s and CLS under 0.1.
  - Priority load only the hero covers.

---

## 12. Scripts and guards

- **`npm run lint:copy`** (`scripts/lint-copy.ts`, rules in `lib/copy-lint.ts`) scans:
  - `content/seed/**` text fields and the Markdown bodies;
  - JSX text and user visible string props in `app/**` and `components/**` (`alt`, `title`, `aria-label`, `placeholder`, `label`, `content`), extracted with the TypeScript compiler API. It skips `className`, `href`, `src`, `id`, `key`, `style` and data attributes.

  It flags "—", "–", hyphens between letters in prose (skipping URLs, slugs, ISBNs, code and entries in `content/copy-allowlist.txt`), the banned words from 6.3, emoji and "lorem". It exits non zero and prints the file and line.
- **`npm run preflight`** (`scripts/preflight.ts`) lists:
  - every `TODO_OWNER` and `OWNER_CONFIRM`;
  - every null or stale price on a published service;
  - every published review without first hand notes;
  - every featured book with `availableOnAudiobooksCom` set to false;
  - missing illustration and logo files.

  It must pass before the owner applies to the affiliate program.
- Run both at every checkpoint.

---

## 13. `site.config.ts` (placeholders the owner fills in)

```ts
export const site = {
  name: 'TODO_OWNER',
  domain: 'TODO_OWNER',
  tagline: 'Honest audiobook app and book reviews',
  contactEmail: 'TODO_OWNER',          // on the site's own domain
  mailingAddress: 'TODO_OWNER',        // physical address, not a PO box
  author: { name: 'TODO_OWNER', role: 'Editor', bio: 'TODO_OWNER', photo: null, links: [] },
  affiliatePrograms: [],               // only programs we actually belong to
  social: [],                          // only accounts that exist
  methodClaims: { /* OWNER_CONFIRM texts from 7.10 */ },
  newsletterSchedule: 'TODO_OWNER',    // e.g. "every Friday"
  replyTime: 'TODO_OWNER',
};
```

Never use "Audiobooks.com", "Audible" or any other trademark in the site name, logo or domain.

---

## 14. Build order

1. Scaffold the project, set up tokens and fonts, build Button and the other UI primitives, and build `/styleguide` (every component and color, shown on white, grey and each pastel).
2. Write the seed schemas and the data layer, with a small verified seed (at least 7 services, 8 books and 3 guides) so the home page renders real content.
3. Build the home page, every section. **CHECKPOINT 1.**
4. Build the service review template, plus the full Audiobooks.com and Audible reviews. **CHECKPOINT 2.**
5. Build the book review template, the books index and genre pages, and 8 full draft reviews.
6. Build compare, guides and lists.
7. Build the trust pages, contact, search, 404 and newsletter pages.
8. Do the SEO, accessibility and performance pass, then run `lint:copy` and `preflight`. **CHECKPOINT 3.**

## 15. Definition of done (phase 1)

- Every page renders from the data layer. No facts are hard coded in components.
- Zero copy lint errors. Zero banned icons. No gradients outside the `.btn` classes (grep for `gradient` and confirm).
- Lighthouse on mobile, for the home page, one service review and one book review: Performance 90+, Accessibility 100, Best Practices 100, SEO 100.
- Screenshots at four widths look calm, centered, soft and handmade, in the spirit of the references.
- `docs/verification-todo.md` lists exactly what the owner still needs to verify or provide.
