# Prompt 2 of 2: Backend (Supabase + Next.js)

> How to use: run this only after Prompt 1 (frontend) is approved. In Claude Code say:
> "Read `docs/prompts/02-backend-prompt.md` fully and follow it. Re-read sections 1, 2 and 3.2 of `01-frontend-prompt.md` first. Stop at every CHECKPOINT."

---

## 0. Your role

You are a senior backend engineer who knows Postgres, Supabase (Auth, RLS, Storage) and the Next.js App Router well. You are adding the backend to an audiobook review site whose frontend already exists and reads from `lib/data/` repository functions backed by JSON seed files.

Your job:

1. Move all content into Supabase without changing any page code.
2. Add the affiliate click redirect, the newsletter (double opt in with a consent record), the contact form and email.
3. Build a private admin dashboard so the owner can publish reviews, update prices and verify facts.
4. Enforce the affiliate program and honesty rules in the database itself, not only in the UI.

Ground rules:

- Read the docs for the installed versions of Next.js, `@supabase/ssr`, `@supabase/supabase-js` and the Supabase CLI before writing code. Do not rely on memory for APIs that changed recently (caching directives, the request interception file name, async `params`, the Supabase API key names, `after`).
- Never invent facts or data. Never scrape audiobooks.com or any retailer.
- Keep the design system from Prompt 1. The admin UI may be denser, but it uses the same tokens, fonts, glossy buttons and bare icons.

---

## 1. Compliance requirements this backend must enforce

| Requirement | Source | Backend feature |
|---|---|---|
| Books promoted must be available on Audiobooks.com | Affiliate agreement, website restrictions | A trigger blocks publishing a book review when `books.available_on_audiobooks_com` is false or never checked. |
| Covers and partner creatives are never modified | Agreement, content usage | Storage keeps the original file byte for byte. No transform pipeline crops, recolors or overlays. Responsive resizing via next/image only, aspect ratio preserved. |
| No scraping; no use of their listings, descriptions or prices | Agreement, content usage | No scraping code. Prices are entered by a human in the admin panel, with `source_url`, `verified_at` and a history table. |
| Email opt in proof: name, date, time, IP, URL, available within 24 hours | Agreement, spam section | `newsletter_subscribers` plus an append only `newsletter_consent_events` table; one click CSV export in admin. |
| Opt out in every email; physical address (not a PO box); no partner names in From or subject; respect advertiser suppression lists | Agreement, spam section; CAN-SPAM; CASL; GDPR | Signed unsubscribe links, RFC 8058 one click unsubscribe headers, the mailing address in every email footer, a sender name equal to the site name, and a `partner_suppressions` table checked before any partner promo send. |
| Own tracking links that redirect to the partner's links | Agreement, spam section | The `/go/{slug}` route handler, which logs the click and issues a 302 to the stored destination. |
| No fraud or aggressive methods | Agreement, fraud section | No cookie stuffing; `/go/` is never prefetched, sets no cookies and is noindexed; bot clicks are flagged; destinations are checked against a host allowlist (no open redirect). |
| Real reviews only (FTC rule against fake reviews) | FTC | Database constraints: a published review needs first hand notes of at least 200 characters, a real author and complete scores. There are no user review or rating tables at all. |
| Prices shown are current | Honesty | A price older than 45 days is hidden by the data layer; a daily cron emails the owner a list of stale prices. |

---

## 2. Architecture

```
Browser
  │
  ▼
Next.js on Vercel (App Router)
  ├─ Server Components ── lib/data/* ── cookie-less Supabase client (publishable key) ── cached reads, tagged
  ├─ Server Actions ───── newsletter, contact, admin mutations ── secret key client (server only)
  ├─ Route Handlers ───── /go/[slug], /api/newsletter/unsubscribe, /api/cron/daily
  ├─ Request interception (middleware or proxy, per installed version) ── refresh the Supabase session on /admin only
  └─ /admin (protected) ── cookie-based Supabase client (@supabase/ssr) + requireAdmin()
                │
                ▼
Supabase: Postgres (RLS on every table), Auth (email OTP, admins only), Storage (covers, logos, illustrations, authors)
Resend (or another transactional provider): confirm emails, admin notifications
Vercel Cron: daily maintenance job
```

### 2.1 Supabase clients (three, kept separate)

- `lib/supabase/public.ts`: a cookie-less client using the publishable key. Used only for public reads inside cached data functions. Reading cookies would make every page dynamic and break caching.
- `lib/supabase/server.ts`: a cookie-based client from `@supabase/ssr`, used for admin session work.
- `lib/supabase/admin.ts`: the secret key client. Its first line is `import 'server-only'`. Used in Server Actions and Route Handlers that write to private tables. It must never be imported by client components.

Supabase now offers publishable and secret API keys in addition to the legacy anon and service_role keys. Check which keys this project has and use the new ones if they are available.

---

## 3. Supabase setup

1. Install the Supabase CLI, run `supabase init`, and use `supabase start` for local development.
2. All schema changes are SQL migrations in `supabase/migrations/`, numbered and idempotent where possible.
3. After every migration, generate types with `supabase gen types typescript --local > lib/supabase/types.ts`.
4. Map snake_case rows to the camelCase shapes from Prompt 1 inside `lib/data/mappers.ts`, so page code does not change.

---

## 4. Schema (starting point; refine but keep the guarantees)

```sql
-- 0001_base.sql
create extension if not exists citext;
create extension if not exists pg_trgm;

create type public.content_status as enum ('draft','in_review','published','archived');
create type public.subscriber_status as enum ('pending','confirmed','unsubscribed','bounced','complained');
create type public.service_model as enum ('credits','unlimited','hours','library','deals','mixed');
create type public.cover_source as enum ('open_library','google_books','publisher','audiobooks_com_creative');
create type public.pastel as enum ('mint','butter','lavender','peach','sky','pink','sand');
create type public.billing_period as enum ('month','year','one_time');
create type public.admin_role as enum ('owner','editor');

create or replace function public.set_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

-- Admins
create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email citext not null unique,
  role public.admin_role not null default 'editor',
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

-- People who write for the site (real people only)
create table public.authors (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  full_name text not null,
  role text not null default 'Editor',
  bio text not null,
  photo_path text,                         -- a real photo uploaded by the person
  links jsonb not null default '[]'::jsonb,
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.genres (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  intro text,
  shape text not null check (shape in ('hexagon','rounded_square','flower','circle','double_circle','pill','star_blob')),
  color text not null,                     -- design token name
  sort_order int not null default 0
);

create table public.affiliate_links (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  partner text not null,
  network text,                            -- e.g. 'Post Affiliate Pro'
  destination_url text not null check (destination_url ~ '^https://'),
  deep_link_template text,                 -- only if the program allows deep links; uses {url}
  is_active boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Score criteria (the same weights shown on /how-we-review)
create table public.score_criteria (
  key text primary key,                    -- value, catalog, app, flexibility, trial_cancel, extras
  label text not null,
  weight numeric(4,3) not null check (weight > 0 and weight <= 1),
  description text not null,
  sort_order int not null default 0
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  website_url text not null check (website_url ~ '^https://'),
  affiliate_link_id uuid references public.affiliate_links(id) on delete set null,
  logo_path text,
  tagline text not null,
  best_for text,
  skip_if text,
  model public.service_model not null,
  regions text[] not null default '{}',
  owner_company text,
  free_trial_days int check (free_trial_days is null or free_trial_days between 0 and 365),
  trial_terms text,
  keeps_books_after_cancel boolean,
  offline_listening boolean,
  verdict text,
  pros text[] not null default '{}',
  cons text[] not null default '{}',
  body_md text,
  trial_notes text,
  pastel public.pastel not null default 'sand',
  illustration_path text,
  overall_score numeric(2,1) check (overall_score between 0 and 5), -- maintained by trigger only
  status public.content_status not null default 'draft',
  author_id uuid references public.authors(id),
  published_at timestamptz,
  facts_verified_at timestamptz,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint services_publish_guard check (
    status <> 'published' or (
      char_length(coalesce(trial_notes, '')) >= 200
      and author_id is not null and published_at is not null and facts_verified_at is not null
    )
  )
);

create table public.service_scores (
  service_id uuid not null references public.services(id) on delete cascade,
  criterion text not null references public.score_criteria(key),
  score numeric(2,1) not null check (score between 0 and 5),
  note text,
  primary key (service_id, criterion)
);
-- Trigger: after insert/update/delete on service_scores, recompute services.overall_score
-- as round(sum(score * weight) / sum(weight), 1). Never accept overall_score from the client.

create table public.service_plans (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete cascade,
  name text not null,
  price_cents int check (price_cents is null or price_cents >= 0),
  currency char(3) not null default 'USD',
  billing_period public.billing_period not null default 'month',
  region char(2) not null default 'US',
  credits_per_period int,
  listening_hours int,
  includes text[] not null default '{}',
  source_url text not null check (source_url ~ '^https://'),
  verified_at timestamptz not null,
  verified_by uuid references public.authors(id),
  is_current boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index service_plans_current_idx on public.service_plans (service_id) where is_current;

create table public.price_checks (            -- append only history
  id bigint generated always as identity primary key,
  plan_id uuid not null references public.service_plans(id) on delete cascade,
  observed_price_cents int,
  currency char(3) not null,
  checked_at timestamptz not null default now(),
  checked_by uuid references public.authors(id),
  source_url text not null,
  note text
);

create table public.books (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text,
  authors text[] not null check (cardinality(authors) >= 1),
  narrators text[] not null default '{}',
  isbn13 text unique check (isbn13 ~ '^97[89][0-9]{10}$'),
  runtime_minutes int check (runtime_minutes > 0),
  audio_publisher text,
  release_year int check (release_year between 1800 and 2100),
  language text not null default 'en',
  series_name text,
  series_number numeric(5,1),
  abridged boolean not null default false,
  cover_path text,
  cover_source public.cover_source,
  cover_source_url text,
  cover_credit text,
  available_on_audiobooks_com boolean not null default false,
  audiobooks_com_checked_at timestamptz,
  audiobooks_com_url text,                 -- typed by a human after viewing the page
  fact_source_urls text[] not null default '{}',
  search tsvector,                         -- maintained by trigger (array_to_string is not immutable, so a generated column fails)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index books_search_idx on public.books using gin (search);
create index books_title_trgm_idx on public.books using gin (title gin_trgm_ops);

create table public.book_genres (
  book_id uuid not null references public.books(id) on delete cascade,
  genre_id uuid not null references public.genres(id) on delete cascade,
  primary key (book_id, genre_id)
);

create table public.book_reviews (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null unique references public.books(id) on delete cascade,
  author_id uuid references public.authors(id),
  score_story numeric(2,1) check (score_story between 0 and 5),
  score_narration numeric(2,1) check (score_narration between 0 and 5),
  score_production numeric(2,1) check (score_production between 0 and 5),
  overall_score numeric(2,1) generated always as (
    case when score_story is not null and score_narration is not null and score_production is not null
      then round(score_story * 0.4 + score_narration * 0.4 + score_production * 0.2, 1) end
  ) stored,
  verdict text,
  body_md text,
  spoilers_md text,
  listening_notes text,
  listened_on date,
  listened_on_service_id uuid references public.services(id),
  best_for text,
  skip_if text,
  best_speed numeric(3,2),
  featured boolean not null default false,
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint book_reviews_publish_guard check (
    status <> 'published' or (
      char_length(coalesce(listening_notes, '')) >= 200 and author_id is not null and published_at is not null
      and score_story is not null and score_narration is not null and score_production is not null
    )
  )
);
-- Trigger enforce_book_available: BEFORE INSERT OR UPDATE on book_reviews, when NEW.status = 'published',
-- raise an exception unless the book has available_on_audiobooks_com = true
-- and audiobooks_com_checked_at is not null.

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  kind text not null check (kind in ('guide','list','news')),
  title text not null,
  dek text not null,
  body_md text not null default '',
  hero_image_path text,
  pastel public.pastel not null default 'sand',
  author_id uuid references public.authors(id),
  reading_minutes int,
  related_service_ids uuid[] not null default '{}',
  related_book_ids uuid[] not null default '{}',
  status public.content_status not null default 'draft',
  published_at timestamptz,
  search tsvector,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint articles_publish_guard check (status <> 'published' or (author_id is not null and published_at is not null))
);

create table public.list_items (
  article_id uuid not null references public.articles(id) on delete cascade,
  position int not null,
  book_id uuid not null references public.books(id),
  blurb_md text not null,
  primary key (article_id, position)
);
-- A trigger rejects list items whose book is not available on Audiobooks.com when the list is published.

create table public.comparisons (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  service_a_id uuid not null references public.services(id),
  service_b_id uuid not null references public.services(id),
  title text not null,
  verdict text,
  categories jsonb not null default '[]'::jsonb,   -- [{ "label": "...", "winner": "a" | "b" | "tie", "note": "..." }]
  body_md text,
  author_id uuid references public.authors(id),
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (service_a_id <> service_b_id)
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  scope text not null check (scope in ('home','service','book','article','comparison','general')),
  ref_id uuid,
  question text not null,
  answer_md text not null,
  sort_order int not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.listen_styles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  label text not null,
  explainer text not null,
  illustration_path text,
  top_plan_id uuid references public.service_plans(id),
  runner_up_plan_id uuid references public.service_plans(id),
  sort_order int not null default 0
);

create table public.site_settings (           -- owner editable values (address, disclosure text, schedule)
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Affiliate clicks (privacy friendly)
create table public.click_events (
  id bigint generated always as identity primary key,
  link_id uuid not null references public.affiliate_links(id) on delete cascade,
  occurred_at timestamptz not null default now(),
  page_path text,
  placement text,                          -- hero, service_card, verdict, sticky_bar, book_cta, ...
  book_id uuid references public.books(id) on delete set null,
  referrer_host text,
  country char(2),
  device text check (device in ('mobile','tablet','desktop','bot','unknown')),
  ip_hash text not null,                   -- sha256(ip + IP_HASH_SALT + yyyy-mm-dd), never the raw IP
  is_bot boolean not null default false
);
create index click_events_link_time_idx on public.click_events (link_id, occurred_at desc);

create table public.click_daily (            -- rollup kept after raw rows are deleted
  day date not null,
  link_id uuid not null references public.affiliate_links(id) on delete cascade,
  placement text not null default '',
  clicks int not null,
  bot_clicks int not null,
  primary key (day, link_id, placement)
);

-- Newsletter
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email citext not null unique,
  first_name text not null check (char_length(first_name) between 1 and 80),
  status public.subscriber_status not null default 'pending',
  consent_text text not null,              -- exact text shown next to the form
  consent_version text not null,
  consent_ip inet not null,                -- raw IP kept as proof of consent (disclosed in the privacy policy)
  consent_user_agent text,
  consent_source_url text not null,
  consented_at timestamptz not null default now(),
  confirm_token_hash text unique,
  confirm_expires_at timestamptz,
  confirmed_at timestamptz,
  confirm_ip inet,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.newsletter_consent_events (   -- append only audit trail
  id bigint generated always as identity primary key,
  subscriber_id uuid not null references public.newsletter_subscribers(id) on delete cascade,
  event text not null check (event in ('subscribed','confirm_sent','confirmed','unsubscribed','resubscribed','bounced','complained')),
  ip inet,
  user_agent text,
  source_url text,
  consent_text text,
  method text,                             -- form, link, one_click, admin
  created_at timestamptz not null default now()
);

create table public.email_suppressions (
  email_hash text primary key,             -- sha256 of the lowercased email
  reason text not null check (reason in ('unsubscribed','bounced','complained','manual')),
  created_at timestamptz not null default now()
);

create table public.partner_suppressions (   -- suppression lists supplied by advertisers
  partner text not null,
  hash_type text not null check (hash_type in ('md5','sha256','plain')),
  email_hash text not null,
  imported_at timestamptz not null default now(),
  primary key (partner, hash_type, email_hash)
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email citext not null,
  topic text not null check (topic in ('general','correction','partnership','privacy','other')),
  message text not null check (char_length(message) between 10 and 5000),
  ip_hash text not null,
  user_agent text,
  created_at timestamptz not null default now(),
  handled_at timestamptz,
  handled_by uuid references auth.users(id)
);

create table public.rate_limits (
  bucket text not null,
  window_start timestamptz not null,
  hits int not null default 0,
  primary key (bucket, window_start)
);

create or replace function public.hit_rate_limit(p_bucket text, p_limit int, p_window_seconds int)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  w timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  n int;
begin
  insert into rate_limits(bucket, window_start, hits) values (p_bucket, w, 1)
  on conflict (bucket, window_start) do update set hits = rate_limits.hits + 1
  returning hits into n;
  return n <= p_limit;
end $$;
revoke all on function public.hit_rate_limit(text, int, int) from public, anon, authenticated;

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,                    -- insert, update, delete, publish, unpublish, verify_price
  table_name text not null,
  row_id text,
  diff jsonb,
  created_at timestamptz not null default now()
);
```

Also add:

- `set_updated_at` triggers on every table that has `updated_at`.
- Search vector triggers on `books` and `articles`.
- A generic audit trigger on the content tables (services, service_plans, books, book_reviews, articles, comparisons, faqs, affiliate_links).
- A `public_current_plans` view that joins current plans to published services and adds `is_stale` (`verified_at < now() - interval '45 days'`).

---

## 5. Row Level Security

Enable RLS on every table. No exceptions.

- **Public read (`anon`, `authenticated`):**
  - `services` where `status = 'published' and published_at <= now()`;
  - current `service_plans` and `service_scores` of published services;
  - `books` that have a published review or appear in a published list;
  - published `book_reviews`, `articles`, `comparisons` and `list_items` of published lists;
  - published `faqs`;
  - `genres`, `authors`, `score_criteria`, `listen_styles`, `site_settings`.
- **No public access at all:** `affiliate_links`, `click_events`, `click_daily`, `newsletter_subscribers`, `newsletter_consent_events`, `email_suppressions`, `partner_suppressions`, `contact_messages`, `rate_limits`, `audit_log`, `admin_users`, `price_checks`.
- **Admins:** `for all to authenticated using (public.is_admin()) with check (public.is_admin())` on the content tables. Read access on the private tables. Only `owner` admins may modify `admin_users`.
- Public form writes (newsletter, contact, clicks) go through Server Actions and Route Handlers using the secret key client after validation. Never open insert policies to `anon`.

Write pgTAP tests (`supabase/tests/*.sql`, run with `supabase test db`) that prove:

- anon cannot read any private table;
- anon sees only published rows;
- publishing a service or book review without notes fails;
- publishing a review of a book not available on Audiobooks.com fails;
- `overall_score` cannot be set directly.

---

## 6. Storage

- **Buckets:** `covers`, `logos`, `illustrations`, `authors`. All public read; writes for admins only (storage policies using `public.is_admin()`).
- **Paths:** `covers/{isbn13}.jpg`, `logos/{service-slug}.svg` (or `.png`), `illustrations/{file}.png`, `authors/{author-slug}.jpg`.
- Uploads keep the original bytes. Do not crop, recolor, watermark or recompress covers or partner creatives. Validate the content type and size (covers at most 5 MB, illustrations at most 8 MB).
- Add the Supabase storage hostname to `images.remotePatterns` in `next.config`.
- Migrate the phase 1 files from `public/covers`, `public/logos` and `public/images` with a script (`scripts/upload-assets.ts`), then update the paths in the database.

---

## 7. Auth and the admin guard

- Supabase Auth with email OTP or magic link. Turn off public sign ups in the Supabase project settings. The owner is added by a documented SQL snippet: insert into `admin_users` after their first login.
- The request interception file (whatever the installed Next.js version calls it) refreshes the Supabase session for `/admin` paths only.
- Do not rely on interception alone. Every admin layout, page, Server Action and Route Handler calls `requireAdmin()`, which:
  1. reads the user with `supabase.auth.getUser()` (verified against the server, not just the cookie);
  2. checks `admin_users`;
  3. redirects or throws otherwise.

  (A past Next.js middleware bypass vulnerability is the reason for this.)
- `/admin/login` uses the site design: a centered white sheet, an email input and a glossy green "Email me a sign in link" button.

---

## 8. Data layer swap

1. Replace the internals of every `lib/data/*` function with Supabase queries through the public client. Keep the signatures and return shapes identical.
2. Caching: use the installed Next.js version's recommended cache API (for example `'use cache'` with `cacheTag` and `cacheLife` if cache components are enabled; otherwise the documented alternative).
   - Tags: `services`, `service:{slug}`, `plans`, `books`, `book:{slug}`, `reviews`, `articles`, `article:{slug}`, `comparisons`, `faqs`, `genres`, `settings`.
   - Every admin mutation revalidates the affected tags.
3. Stale price rule: a plan with `is_stale` true returns `priceCents: null` and `staleSince` to the UI, which then shows "Check current price on {Service}".
4. Seed: `scripts/seed-from-json.ts` upserts every `content/seed/*.json` file into the database by slug (idempotent). Run it locally, then compare the home page against Checkpoint 1 screenshots at all four widths. It must look identical.
5. After the swap is verified, delete the JSON reads from `lib/data/`. Keep the seed files in `content/seed/` only as the source for local reseeding.

### CHECKPOINT A

Show me:

- the migrations;
- the passing pgTAP results;
- the generated types;
- before and after screenshots of the home page.

Wait for approval.

---

## 9. Affiliate redirect `/go/[slug]`

Build it as a Route Handler (GET):

1. Validate the slug format and read the optional query params `p` (placement, at most 40 chars, `[a-z_]`) and `b` (book slug).
2. Look up an active `affiliate_links` row through the admin client, with a short cache (60 seconds).
3. If none is found, redirect to `/reviews` (302).
4. Build the destination:
   - if `b` refers to a book with `audiobooks_com_url` and the link has a `deep_link_template`, substitute `{url}`;
   - otherwise use `destination_url`.

   Check that the final hostname is in `AFFILIATE_ALLOWED_HOSTS`; if it is not, use `destination_url`.
5. Record the click after responding (the installed version's `after` API):
   - `ip_hash` = sha256(ip + `IP_HASH_SALT` + today's date);
   - device from the user agent;
   - `is_bot` using the `isbot` package;
   - country from the hosting geo header if present;
   - `referrer_host` only (no full URL);
   - `page_path` from the referrer path when it is our own origin.
6. Respond with `302` and these headers: `Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow`.
7. Set no cookies. Never render the destination in a page. Never redirect without a user click (this route exists only behind `<a>` elements that are never prefetched).

Deep links: confirm in the affiliate dashboard after approval whether the program supports them and in what format. Until then, `deep_link_template` stays null.

---

## 10. Newsletter (double opt in with consent proof)

### 10.1 Subscribe (Server Action)

1. Validate with zod: `firstName` (1 to 80 chars), `email`, `sourcePath` (an internal path), and an empty `honeypot`.
2. Rate limit: 5 per hour per IP hash, 3 per day per email.
3. Read the IP from the trusted forwarded header for the host (on Vercel, the first value of `x-forwarded-for`), and the user agent.
4. Build `consent_source_url` = site URL + `sourcePath`. Store the exact `consent_text` and the current `consent_version`.
5. Handle each case without leaking whether an email exists (the response is always "check your email"):
   - **New address:** insert a `pending` subscriber; add a `subscribed` event.
   - **Pending:** refresh the token and resend.
   - **Unsubscribed:** set back to `pending` with new consent fields; add a `resubscribed` event.
   - **Confirmed:** send nothing new.
6. Token: 32 random bytes, base64url encoded. Store only its sha256 hash, with a 48 hour expiry. Email the raw token once. Add a `confirm_sent` event.

### 10.2 Confirm

- The confirmation link opens `/newsletter/confirm?token=...`, a page with a glossy green "Yes, subscribe me" button.
- The button POSTs to a Server Action that confirms the subscription. Email security scanners follow GET links automatically, so a GET must never confirm anything.
- On success: set `confirmed`, `confirmed_at` and `confirm_ip`, clear the token hash, add a `confirmed` event, and redirect to `/newsletter/confirmed`.

### 10.3 Unsubscribe

- **Token:** stateless HMAC. `t = base64url(subscriberId + "." + hmacSha256(TOKEN_SIGNING_SECRET, subscriberId))`. Verify with a constant time compare.
- **Page:** `/newsletter/unsubscribe?t=...` shows a button that POSTs, then redirects to `/newsletter/unsubscribed`.
- **One click (RFC 8058):** a POST to `/api/newsletter/unsubscribe?t=...` unsubscribes immediately. Every email includes these headers:
  - `List-Unsubscribe: <https://{domain}/api/newsletter/unsubscribe?t=...>, <mailto:{unsubscribe address}>`
  - `List-Unsubscribe-Post: List-Unsubscribe=One-Click`
- On unsubscribe: set `unsubscribed`, add an `unsubscribed` event with its method, and add an `email_suppressions` row.

### 10.4 Emails

- **Provider:** Resend, with React Email templates styled like the site: a white card, a Google Sans fallback font stack, and a green button built from HTML and inline CSS (no images; a gradient with a solid `#14E25B` fallback for clients that ignore gradients). No tracking pixels.
- **From:** `{site name} <hello@{domain}>`. Partner names never appear in the From line or the subject.
- **Footer of every email:** the site name, the physical mailing address from `site_settings` (not a PO box), why the person is receiving the email, and the unsubscribe link.
- **Development:** `EMAIL_TRANSPORT=console` writes emails to `.emails/*.html` and logs the links, so tests can read them.
- **Domain:** document the SPF, DKIM and DMARC records the owner must add.

### 10.5 Sending issues (later phase; build the guardrails now)

The newsletter send feature can come later. Any future send function must:

- send only to `confirmed` subscribers;
- skip `email_suppressions`;
- for any issue promoting a partner, also skip matches in that partner's `partner_suppressions` (hash each subscriber email the same way the partner did);
- include the compliant footer and the unsubscribe headers.

Build the `partner_suppressions` CSV import in admin now.

---

## 11. Contact form

A Server Action that:

1. Validates with zod and checks the honeypot.
2. Rate limits: 3 per hour per IP hash.
3. Inserts a `contact_messages` row.
4. Emails the owner a notification (to `ADMIN_NOTIFY_EMAIL`) containing a link to the admin inbox, not the full message, so no user text is relayed in bulk.
5. Returns a success state shown inline in the site style.

Send no auto reply that includes the user's text.

---

## 12. Admin dashboard `/admin`

Use the same design tokens. The layout is a left rail of micro uppercase links plus a white sheet for the content.

| Page | What it does |
|---|---|
| `/admin` | Overview cards: stale prices count, drafts waiting, books with availability not checked in 90 days, clicks over the last 7 and 30 days by link and placement, new confirmed subscribers, unread messages. |
| `/admin/services`, `/admin/services/[id]` | Edit all fields, scores per criterion (the overall score updates live from the same weights), Markdown body with preview, trial notes, and publish or unpublish. A plans table has a **Mark checked today** button: it asks to confirm or change the price, writes a `price_checks` row, and updates `verified_at`. Shows the price history. |
| `/admin/books`, `/admin/books/new` | **Import by ISBN:** fetches Open Library (`/isbn/{isbn}.json` plus work and author records) and Google Books as a fallback, prefills the form, and the editor confirms each field. Narrator and runtime are entered by hand with a source URL. The cover downloads from `covers.openlibrary.org/b/isbn/{isbn}-L.jpg?default=false` and is saved unmodified to Storage, with throttling and a descriptive User Agent. A **Checked on Audiobooks.com today** toggle sets `available_on_audiobooks_com` and the timestamp, and asks for the page URL. |
| `/admin/reviews/[bookId]` | Scores, verdict, body, spoilers, listening notes (with a live character count toward 200), best speed, featured flag, publish. |
| `/admin/articles`, `/admin/comparisons`, `/admin/faqs`, `/admin/lists` | Editors with Markdown preview rendered by the site's own renderer. |
| `/admin/links` | Affiliate links CRUD, a test redirect button, click charts (plain bars in the design system, no gradients). |
| `/admin/subscribers` | Search; status filter; **Export consent proof** CSV (first name, email, status, consented_at, consent_ip, consent_source_url, consent_user_agent, consent_text, confirmed_at, confirm_ip); manual unsubscribe; delete on request (GDPR erasure keeps only a suppression hash). Partner suppression import. |
| `/admin/messages` | Contact inbox with a mark handled action. |
| `/admin/authors`, `/admin/settings` | Real author profiles; site settings (mailing address, disclosure text, newsletter schedule, method claims). |

**Live copy lint:** every text editor in admin runs `lib/copy-lint.ts` (the same rules as `npm run lint:copy`) and shows warnings inline: dashes, banned words, emoji. Publishing is blocked while errors remain.

Every mutation is a Server Action that calls `requireAdmin()`, validates with zod, writes the audit log and revalidates cache tags.

---

## 13. Daily cron `/api/cron/daily`

Schedule it with Vercel Cron (the config file the current Vercel docs recommend). The handler checks `Authorization: Bearer ${CRON_SECRET}`.

1. Email the owner a digest of:
   - plans on published services verified more than 30 days ago;
   - books whose Audiobooks.com check is more than 90 days old;
   - drafts that have waited more than 14 days.
2. Delete `pending` subscribers older than 14 days, along with their events. They never confirmed, so no proof is needed.
3. Delete `rate_limits` rows older than 2 days.
4. Delete `contact_messages` handled more than 12 months ago.
5. Roll up `click_events` older than 13 months into `click_daily`, then delete the raw rows.
6. Keep consent records of unsubscribed people for 36 months after unsubscribing, then reduce them to a suppression hash. State this retention in the privacy policy.

---

## 14. SEO from the database

- `sitemap.ts` reads published rows, using `updated_at` as `lastModified`.
- RSS feed at `/guides/rss.xml`.
- A JSON LD builder in `lib/jsonld.ts` covering Organization, WebSite, Review (Book and SoftwareApplication), BreadcrumbList and FAQPage. No aggregate ratings, because there are no user ratings.
- `robots.ts` disallows `/go/`, `/admin`, `/api/` and `/newsletter/confirm`.

---

## 15. Security

- **Headers** in `next.config`:
  - a strict Content Security Policy (self, the Supabase URL, the storage host, the analytics host if any; `frame-ancestors 'none'`);
  - HSTS;
  - `X-Content-Type-Options: nosniff`;
  - `Referrer-Policy: strict-origin-when-cross-origin`;
  - a `Permissions-Policy` that disables camera, microphone and geolocation.
- **Secrets:** server environment variables only. The secret key client is guarded by `server-only`. Add a test that fails if `lib/supabase/admin` is imported anywhere under a `'use client'` file.
- **Input handling:** validate all input with zod; sanitize Markdown output with `rehype-sanitize`; never use `dangerouslySetInnerHTML` without sanitizing.
- **Privacy:** never log raw IPs except `consent_ip` and `confirm_ip`, which are required as proof of consent.
- **Analytics:** cookieless and optional (for example Plausible or Vercel Web Analytics) behind an env flag, so the site needs no cookie banner.

---

## 16. Environment variables

```
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=   # or the legacy anon key if the project has no publishable key
SUPABASE_SECRET_KEY=                    # or the legacy service_role key; server only
RESEND_API_KEY=
EMAIL_FROM=                             # e.g. "Site Name <hello@domain>"
EMAIL_TRANSPORT=resend                  # console in development
ADMIN_NOTIFY_EMAIL=
TOKEN_SIGNING_SECRET=                   # 32+ random bytes
IP_HASH_SALT=                           # 32+ random bytes
CRON_SECRET=
AFFILIATE_ALLOWED_HOSTS=                # comma separated hostnames of partner tracking domains
GOOGLE_BOOKS_API_KEY=                   # optional
NEXT_PUBLIC_ANALYTICS_DOMAIN=           # optional
```

Provide `.env.example` with these keys and comments. Never commit real values.

---

## 17. Testing

- **Vitest:** copy lint rules, token sign and verify, IP hashing, the score calculation (it must match `/how-we-review`), stale price logic, the deep link builder and the host allowlist.
- **pgTAP:** the RLS and publish guard tests from section 5.
- **Playwright, against local Supabase:**
  - subscribe → read the confirm link from `.emails/` → open it → the button POST confirms → status is `confirmed`, with consent events present;
  - a one click unsubscribe POST works;
  - `/go/{slug}` returns a 302 and creates a click row;
  - `/go/unknown` redirects to `/reviews`;
  - an anonymous visit to `/admin` redirects to login;
  - the contact form honeypot blocks bots;
  - publishing a review with short notes fails in the UI with a clear message.
- Add `npm run test`, `npm run test:e2e` and `npm run test:db`. Extend `npm run preflight` to read from the database.

---

## 18. Deployment guide (write it to `docs/deploy.md`)

1. Create the Supabase project. Link it with `supabase link`. Run `supabase db push`.
2. Create the owner account and insert them into `admin_users`.
3. Upload assets (`scripts/upload-assets.ts`) and seed the content.
4. Create the Vercel project and set the environment variables. Add the cron config.
5. Connect the custom domain with HTTPS. Add the email DNS records (SPF, DKIM, DMARC) and verify the domain in Resend.
6. Verify the site in Google Search Console and submit the sitemap.
7. Run the smoke tests on production: newsletter round trip, a `/go/` click, admin login.

---

## 19. Build order

1. Supabase local setup, migrations, RLS and pgTAP tests.
2. Seed, data layer swap, visual parity check. **CHECKPOINT A.**
3. `/go/[slug]` and click logging.
4. Newsletter, contact form and email.
5. Admin auth and the dashboard.
6. Cron, staleness rules and the database aware preflight.
7. Security headers, SEO from the database, the full test suite and `docs/deploy.md`. **CHECKPOINT B:** show test results, a Lighthouse run and the preflight output.

---

## 20. Affiliate approval readiness (preflight must confirm all of these)

- Published content:
  - at least 7 service reviews, each with trial notes;
  - at least 12 book reviews, each with listening notes, every book verified on Audiobooks.com;
  - at least 5 guides;
  - at least 3 comparisons.
- About (real person, real photo), Contact (working form, domain email, mailing address), How we review, Editorial policy, Affiliate disclosure, Privacy, Terms and Cookies all published. No `TODO_OWNER` left anywhere.
- No stale prices on published pages. No broken links (run a link checker over the sitemap).
- The newsletter round trip works on production, with consent proof exportable in one click.
- HTTPS on the custom domain, and email authentication passing.
- In the application's "Additional Information" step, describe the site honestly: an editorial review site, organic search and an opt in newsletter as traffic sources, no paid search on partner brand terms unless the program allows it, no incentivized clicks.
