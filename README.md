# Audiobook review site

An independent audiobook app and book review site built to qualify for the Audiobooks.com affiliate program. Next.js 16 (App Router, Cache Components) and Tailwind CSS 4. There is no database: all content lives in this repository as JSON and Markdown, and the newsletter and contact form work through email.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Useful commands

| Command | What it does |
|---|---|
| `npm run lint:copy` | Fails on dashes, banned AI phrases or emoji in site copy |
| `npm run preflight` | Lists everything still needed before applying to affiliate programs |
| `npm run books:fetch` | Adds books from `content/book-queue.json` and refreshes narrators, runtimes, covers and Audiobooks.com availability |
| `npm run seo:check` | Visits every page of a running site and reports SEO problems: titles, canonical addresses, share images, structured data, broken or orphaned pages |
| `npm run indexnow` | Tells Bing and others about new pages once the site is live (add `-- --send`) |
| `npm run covers` | Downloads book covers from Open Library, unmodified |
| `npm test` | Unit tests |

## Adding a book

1. Add `{ "slug", "title", "author", "genres" }` to `content/book-queue.json`.
2. Run `npm run books:fetch`. It fills in narrators, length, publisher, cover and whether a US edition is for sale on Audiobooks.com, and writes `content/book-fetch-report.json`.
3. Add the review to `content/seed/book-reviews.json` and write the body in `content/seed/bodies/books/{slug}.md`. Leave `scoreStory` as `null` unless the editor really has a rating; the page shows the dated listener average instead. Use headings that fit the book, and count before writing "many listeners".
4. Mark the strongest new titles `featured: true`: they fill the shelf and the "New releases" section on the home page.
4. Run `npm run lint:copy`.

## Where things live

- `site.config.ts`: your name, address, email and other owner settings
- `public/brand`: the logo with a transparent background, as SVG and PNG, in black and in white
- `content/seed/`: services, plans, books, reviews, guides, comparisons, FAQs
- `content/seed/bodies/`: long form review and guide text in Markdown
- `content/pages/`: About, Privacy, Terms and the other trust pages
- `public/covers/` and `public/logos/`: book covers and service logos, shown unmodified
- `docs/prompts/`: the original build prompts and ChatGPT image prompts
- `docs/verification-todo.md`: details still to confirm
- `docs/deploy.md`: step by step deployment

## Adding a blog post, list or profile

- **Blog post:** add an entry to `content/seed/posts.json` and the text in `content/seed/bodies/posts/{slug}.md`. `bookSlugs` decides which covers illustrate it, and `sources` are listed under the text.
- **List:** add an entry with `"kind": "list"` to `content/seed/guides.json`. An intro is optional, in `content/seed/bodies/guides/{slug}.md`.
- **Narrator or author:** add an entry to `content/seed/people.json`. The page appears once two of their books are reviewed.

Launch steps for search engines are in `docs/seo-launch.md`.
