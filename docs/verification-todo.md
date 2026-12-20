# What the owner still needs to provide or check

## Before any affiliate manager looks (added 2026-12-21)

The full application guide, with answers to paste, is in docs/affiliate-application.md.

- [ ] **eveningchapter.com shows a hosting "under construction" page.** The site itself is on Vercel (evening-chapter.vercel.app). In Vercel, add eveningchapter.com and www.eveningchapter.com to the project, then change the DNS records at your domain company to the ones Vercel shows. Keep the MX records, or email to hello@ stops.
- [ ] Check that the hello@eveningchapter.com mailbox receives mail.
- [ ] Contact form and newsletter stay hidden until Vercel has RESEND_API_KEY and EMAIL_FROM (form) plus TOKEN_SIGNING_SECRET and RESEND_AUDIENCE_ID (newsletter). Visitors see the email address instead.
- [ ] Write a short bio in your own words and add a real photo (About page and `site.config.ts`). A named person with a face is what reviewers look for first.
- [ ] Make the GitHub repository private. It is public, and its README and docs say the site was built to qualify for affiliate programs.
- [ ] The editorial policy promises that a person checks every page before it goes live. Read the pages, or change that sentence.
- [ ] Never show star ratings or customer reviews from Audible or Amazon (Associates policy, Participation Requirements (t)). `listenerRating` in books.json is kept only as notes; no page shows it.

`npm run preflight` prints the live version of this list.

All 7 service reviews, 116 book reviews, 16 guides and lists, 21 blog posts, 24 narrator and author pages and 5 comparisons are published. The reviews are based on official pages, catalog data, critics and listener reviews, not on hands on trials or full listens, and the How we review and Editorial policy pages say so. Read every page once before launch: the editorial policy promises that a person reviews each page.

## 1. Your details (site.config.ts)

- [x] `name`: Evening Chapter (chosen by the owner on 2026-12-18, replaces Good Listens)
- [x] `domain`: eveningchapter.com
- [ ] Buy the domain. It was not registered yet on 2026-12-18.
- [ ] Set up the hello@eveningchapter.com mailbox. The site already shows that address.
- [ ] `mailingAddress`: now "Texas, USA". Before sending any newsletter, add the full address with street or PO box, city, state and ZIP (US email law).
- [x] `author.name`: Khadija Bibi (founder, set 2026-12-21)
- [ ] `author.bio` and `author.photo` (a real photo, never an AI face)
- [ ] `newsletterSchedule` and `replyTime`
- [x] `affiliatePrograms`: Amazon Associates (Audible). Add Audiobooks.com once you are accepted.
- [ ] Add eveningchapter.com to the website list in your Amazon Associates account. The tag in the link is `pageturnaudio-20`.
- [ ] `content/pages/about.md`: add a paragraph in your own words about who you are and why you started the site

## 2. Prices (checked 2026-12-07)

| Service | Plan | Price | Source |
|---|---|---|---|
| Audiobooks.com | 1 credit | $14.95/mo | audiobooks.com/pricing |
| Audiobooks.com | 2 and 3 credits | not public | shown as "Check current price" |
| Audiobooks.com | promo | 2 months for $1, new customers | audiobooks.com/2monthsfor1, limited time |
| Audible | Premium Plus 1 / 2 credits, annual | $14.95 / $22.95 / $149.50 | audible.com |
| Audible | Standard | $8.99/mo | launched March 2026 |
| Spotify | Individual / Duo / Family / Student | $12.99 / $18.99 / $21.99 / $6.99 | spotify.com/us/premium |
| Spotify | Audiobooks+ | shown in app only | support.spotify.com |
| Spotify | Audiobooks Access | $9.99/mo | spotify.com/us/audiobooks |
| Libro.fm | 1 / 2 credits, annual | $14.99 / $23.99 / $169.99 | libro.fm (site blocks scripts, recheck by hand) |
| Everand | Standard / Plus / Deluxe | $11.99 / $16.99 / $28.99 | everand.com |
| Storytel | all | not listed | not sold in the US |

Prices older than 45 days hide themselves. Prices also appear in review and guide text (cost per book tables): update the text when a price changes. The Audiobooks.com and Spotify reviews mention promotions seen on December 7, 2026; remove those sentences when the offers end.

## 3. Books (116)

- 115 were found as US editions on Audiobooks.com in December 2026, and each book button links straight to that edition's page.
- [ ] **Threshing Day** reaches Audiobooks.com on 2026-12-28. After that date run `npm run books:fetch -- --only=threshing-day`, then clear `availabilityNote` in `content/seed/books.json` and edit the sentences about it in the Audible and Audiobooks.com reviews.
- Narrators, runtimes and audio publishers come from the US audio edition (Audible catalog); years from Open Library. Several classics have more than one recording: the review names the one we link to.
- The listener rating on each page is the Audible average with its date. Only the 67 older titles also have a rating of ours, for the book itself. Narration and production scores stay empty until you hear a full recording; add them in `content/seed/book-reviews.json` if you do, along with `listeningNotes`.
- To add books, see the README. Run `npm run books:fetch` every month or two to recheck availability.

## 4. Services

- [ ] Optional but valuable: if you try a service, add your dated notes to `trialNotes` in `content/seed/services.json`. They appear in a notes box on the review.
- [ ] Logos in `public/logos/` are each company's own app icon or logo. If you prefer wordmarks from their press pages, replace the files.

## 5. Images (ChatGPT prompts in docs/prompts/03-image-prompts.md)

All 23 illustrations are in public/images. Check that each one matches the style rules (no gradients, soft and cute, no AI sparkle icons) and that none shows a real person.

## 6. Launch

- [ ] Follow docs/deploy.md (Vercel, Resend, domain)
- [ ] Have the privacy policy and terms reviewed
