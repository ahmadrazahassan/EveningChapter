# Deploying the site

The site has no database. Content is read from `content/seed` at build time, every page is generated ahead of time, and the only server code is the newsletter, the contact form and the `/go` redirect.

## 1. Vercel

1. Push the project to a GitHub repository and import it into Vercel.
2. Set the variables from `.env.example` with production values. Generate `TOKEN_SIGNING_SECRET` and `IP_HASH_SALT` with
   `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`.
3. Never set `SHOW_DRAFTS` in production.

## 2. Domain and email

1. Connect your custom domain in Vercel (HTTPS is automatic).
2. Create a Resend account, add and verify your domain, and add the DNS records it shows:
   - **SPF**: a TXT record including Resend's sending servers
   - **DKIM**: the CNAME or TXT records Resend generates
   - **DMARC**: a TXT record at `_dmarc.yourdomain.com`, for example `v=DMARC1; p=quarantine; rua=mailto:you@yourdomain.com`
3. Set `EMAIL_FROM` to an address on that domain and `EMAIL_TRANSPORT=resend`.
4. In Resend, create an audience for the newsletter and set `RESEND_AUDIENCE_ID`. Confirmed subscribers are saved there, which is your proof of consent.
5. Set `CONTACT_INBOX_EMAIL` to the inbox that should receive contact form messages.

## 3. Search Console

Verify the domain in Google Search Console and submit `https://yourdomain.com/sitemap.xml`.

## 4. Smoke tests on production

- Subscribe with a real address, click the confirm link, press the button, then check the contact appears in your Resend audience.
- Click the unsubscribe link in a test email and check the contact is marked unsubscribed.
- Click a book's Audiobooks.com button and check it opens that book's page.
- Send a contact form message and check it arrives in your inbox.

## 5. After affiliate approval

1. Replace the plain URLs in `content/seed/affiliate-links.json` with your tracking links and set `isAffiliate` to true. Set `direct` to true when a program wants its own address on the page (Amazon does); those buttons then skip `/go`.
2. If the program supports deep links, add the template (with `{url}` where the book URL goes) and list the tracking host in `AFFILIATE_ALLOWED_HOSTS`.
3. Add the program to `site.affiliatePrograms` in `site.config.ts`.

## 6. Keeping facts fresh

- Prices hide themselves after 45 days. Check each service's pricing page, update `content/seed/plans.json` and the `verifiedAt` dates.
- Run `npm run books:fetch` every month or two to recheck Audiobooks.com availability.

## 7. Before applying to Audiobooks.com

Run `npm run preflight` until it passes. In the application, describe the site honestly: an editorial review site, organic search and an opt in newsletter as traffic sources, no paid search on partner brand terms unless the program allows it, and no incentivized clicks.
