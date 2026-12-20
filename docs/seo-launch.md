# Getting found: what to do at launch and after

The site is built for search. What nobody can build in advance is trust in a new domain, and that takes weeks to months. Expect the first visits from very specific searches (a book title plus "audiobook length" or "who narrates"), not from "best audiobook app".

## Day one, in this order

1. Set `name` and `domain` in `site.config.ts` and deploy (see `docs/deploy.md`). Until the domain is set, canonical addresses point to localhost.
2. Run `npm run seo:check -- https://your-domain.com`. It must say "no problems found".
3. **Google Search Console:** add the domain, put the code in `verification.google` in `site.config.ts`, deploy, verify, then submit `https://your-domain.com/sitemap.xml`.
4. Use "Request indexing" in Search Console for about ten pages. Suggested: the home page, `/blog/acotar-audiobooks-in-order`, `/blog/new-audiobooks-january-2027`, `/blog/audiobooks-com-free-trial`, `/reviews/audiobooks-com`, `/lists/best-audiobooks-of-2026`, `/books/yesteryear`, `/books/the-calamity-club`, `/narrators/julia-whelan`.
5. **Bing Webmaster Tools:** import the site from Search Console, or use `verification.bing`.
6. Run `npm run indexnow -- --send`. Bing, Yandex, Seznam and Naver hear about every page within minutes. Google does not take part.

## Every week

- Publish one or two blog posts. New releases and series orders bring the quickest searches, because few pages answer them yet.
- Review two or three new audiobooks. Update a page only when something on it changed, and change its date only then.
- After each deploy: `npm run indexnow -- --send --since=YYYY-MM-DD`.

## Dates that need an edit

- **2026-12-28:** Threshing Day reaches Audiobooks.com. Update its book entry, the two service reviews, `/blog/new-audiobooks-january-2027` and `/blog/fourth-wing-audiobooks-in-order`.
- **2027-01-12:** A Court of Forgotten Melody. Add the narrator and length to `/blog/acotar-audiobooks-in-order`.
- **After Christmas:** `/blog/last-minute-audiobook-gifts` is seasonal. Retitle it for birthdays or refresh it next December.
- **Around 2027-02-01:** prices older than 45 days hide themselves. Recheck them.

## Links from other sites

Search engines judge a new site mostly by who links to it. The page most worth telling people about is `/blog/audiobook-statistics-2026` (sourced figures). The old review study is unpublished: it was built from collected Audible reviews, which Amazon's Associates policy forbids using. Send them to book bloggers, librarians and newsletters that write about audiobooks. Never buy links: it can get a site removed from Google.

## What is already in place

- One canonical address, title, description and share image per page
- Structured data: reviews, audiobooks, blog posts, lists, breadcrumbs, the editor and the organization. Audible's listener averages are never marked up as our own ratings, because Google forbids it.
- Sitemap with cover images, an RSS feed at `/feed.xml`, and links between every book, narrator, author, list and post
- Static pages that load quickly, with images in modern formats

## Before applying to the affiliate program

- [ ] **Consent record.** The agreement asks for the name, date, time, IP address and URL of every newsletter sign up within 24 hours. Today the site only logs a hashed email and the time. Decide where to store the full record before sending a first newsletter.
- [ ] **Availability checks.** `npm run books:fetch` reads the public Audiobooks.com sitemap and title pages with a script. Their agreement forbids robots and data mining for affiliates, so after you join, ask your affiliate manager for a product feed, or check titles by hand.
- [ ] **Search ads.** `/partners` promises that you do not bid on brand names. Keep it that way, or change the page.
- [ ] **Traffic figures.** `/partners` offers a recent report on request. Export it from Search Console when somebody asks.
