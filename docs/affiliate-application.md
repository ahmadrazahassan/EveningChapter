# Applying to the Audiobooks.com affiliate program

Sign up form: https://audiobookscom.postaffiliatepro.com/affiliates/signup.php
It has three steps: Personal info, Additional information, Terms and conditions.

## Before you press "Join"

Managers open the site while they read the form. Do these first, in this order:

1. **eveningchapter.com opens the site.** Today it points at the domain company's server. In Vercel add `eveningchapter.com` and `www.eveningchapter.com` to the project, then copy the DNS records Vercel shows into your livedns.co.uk panel. Check that https://eveningchapter.com loads the home page.
2. **hello@eveningchapter.com receives mail.** Create the mailbox at your domain company and send it a test. Use this address in the form: a matching domain email looks far more trustworthy than a free one.
3. **Bio and photo on the About page.** Add 2 or 3 sentences in your own words to `site.author.bio` and a real photo to `site.author.photo` in `site.config.ts`.
4. **Google Search Console** verified, with the sitemap submitted (see `docs/seo-launch.md`). It also gives you real traffic numbers to quote.

## Step 1: Personal info

Use the founder's real name, Khadija Bibi, as it appears on the site. The payout needs a tax form (W-9 in the US, W-8BEN outside it) with the same name and address, and a mismatch delays payment. Use hello@eveningchapter.com as the username.

## Step 2: Additional information (answers to paste)

**Website:** https://eveningchapter.com

**About your website and how you will promote us (one paragraph, use it for any "describe" box):**

> Evening Chapter (eveningchapter.com) is an independent audiobook review site that I founded and edit myself, after four years as a devoted audiobook listener. It covers 116 audiobooks and more than 40 guides and comparisons for US listeners, with every price dated and sourced. We are already an Amazon Associate promoting Audible, and I would like to promote Audiobooks.com through content rather than volume: 115 book reviews link straight to the matching title with your 30 day free trial, alongside a full Audiobooks.com review, a free trial guide and a comparison with Audible. Traffic is organic search and direct visits only, with no brand bidding, no coupon or incentive traffic and no pop ups. Every affiliate link is clearly labeled.

**"Get approved faster by telling us your plans to promote our offer:"**

> I run Evening Chapter (eveningchapter.com), an independent audiobook review site for US listeners, and I am already an Amazon Associate promoting Audible. My plan is to make your 30 day free trial the main recommendation across the site:
>
> 1. Home page: the 3 book free trial becomes the main button at the top, and Audiobooks.com stays the featured pick on our app comparison board.
> 2. Book reviews: 115 reviews link straight to the matching title on Audiobooks.com through your tracking link, and every new review of a title you carry gets the same "Where to listen" panel.
> 3. Ready to buy pages: a full Audiobooks.com review, a day by day free trial guide and an Audiobooks.com vs Audible comparison.
> 4. Guides: our guides to credits, cancelling and first audiobooks mention the trial where it fits.
>
> Every mention states the price after the trial and is labeled as an affiliate link. Traffic is organic search and direct visits only, with no brand bidding, no coupons or incentives and no pop ups.

**If the form asks only for traffic sources:**

> Organic search and direct visits. No paid search on Audiobooks.com brand terms or misspellings, no coupon or incentive traffic, no unsolicited email, and no pop ups or forced redirects.

**Monthly visitors:** give the real number from Search Console or Vercel Analytics. If the site is young, say so honestly and point to the content instead. Managers check, and an invented number is the quickest way to be refused.

**Pages to show the manager:**

- https://eveningchapter.com/reviews/audiobooks-com
- https://eveningchapter.com/blog/audiobooks-com-free-trial
- https://eveningchapter.com/compare/audiobooks-com-vs-audible
- https://eveningchapter.com/books/yesteryear (a typical book page with its Audiobooks.com button)
- https://eveningchapter.com/partners

## Step 3: Terms

Read them before you accept. The FAQ already rules out: Audiobooks.com as a keyword in search ads (misspellings included), the brand in your domain, changing their banners or logos, and earning on your own sign ups. The site follows all of these.

## A short note to the affiliate manager (optional, after you apply)

> Hi, I have just applied to the Audiobooks.com affiliate program with eveningchapter.com, an audiobook review site for US listeners. We have 115 book reviews that link to the matching title page on Audiobooks.com, plus a full review of the service and a free trial guide. Our disclosure and promotion rules are at eveningchapter.com/partners. Happy to answer any questions. Thank you.

## The day you are approved

1. In the affiliate panel, open Promotion, then Banners & Links. Your ID is the value after `a_aid=` in any link.
2. Put it in `audiobooksComAffiliateId` in `site.config.ts`, then commit and push.
3. That one change makes every Audiobooks.com button a tracked link (the book pages deep link to each title), adds the "affiliate link" labels, lists the program in the affiliate disclosure, and puts the 3 book free trial first on the home page and in the phone bar.
4. Open any book page on the live site, click "Listen with a free trial on Audiobooks.com" and check that the address passes through `audiobookscom.postaffiliatepro.com` and lands on the book. Then check that the click shows in your panel.
5. Ask the manager for the product feed or API they mention on the program page, and stop running `npm run books:fetch` against their site: their terms forbid scripts that collect data from it.
6. Ask whether the "2 months for $1" offer pays a commission. Their page says commission is paid per free trial sign up, so the site promotes the free trial only.
