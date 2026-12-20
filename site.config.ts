/**
 * Owner settings. Every value marked TODO_OWNER must be replaced before launch.
 * `npm run preflight` lists anything still missing.
 *
 * Never put "Audiobooks.com", "Audible" or any other trademark in the site name,
 * logo or domain.
 */
/** The site's own domain without https, for example eveningchapter.com. The contact email follows it. */
const domain: string = 'eveningchapter.com';
const contactUser = 'hello';

/**
 * Your Audiobooks.com affiliate ID: the a_aid value in the links in your Post Affiliate Pro panel.
 * Leave it empty until you are approved. Once it is set, every Audiobooks.com button on the site
 * becomes a tracked affiliate link, gets the "affiliate link" label, the free trial moves to the
 * top of the home page, and the program is added to the affiliate disclosure.
 */
export const audiobooksComAffiliateId: string = '';

export const site = {
  /** Shown in the header, footer wordmark and page titles. */
  name: 'Evening Chapter',
  /** Used when the name is still a placeholder, so the layout can be judged. */
  previewName: 'Evening Chapter',
  domain,
  tagline: 'Honest audiobook app and book reviews',
  /** hello@ on the site's own domain. Fills in automatically once the domain is set. */
  contactEmail: domain.startsWith('TODO_OWNER') ? 'TODO_OWNER' : `${contactUser}@${domain}`,
  /**
   * Postal address shown in every newsletter email and on the privacy page. US email law
   * (CAN SPAM) needs a full address: street, city, state and ZIP. A USPS PO box or a
   * private mailbox service also counts.
   */
  mailingAddress: 'Texas, USA',
  author: {
    id: 'editor',
    name: 'Khadija Bibi',
    role: 'Founder and editor',
    bio: 'TODO_OWNER',
    /** Path to a real photo in /public, for example /team/editor.jpg. Never an AI face. */
    photo: null as string | null,
    links: [] as { label: string; url: string }[],
  },
  /** Only programs the site actually belongs to, for example "Audiobooks.com affiliate program". */
  affiliatePrograms: [
    'the Amazon Associates program, which includes Audible',
    ...(audiobooksComAffiliateId ? ['the Audiobooks.com affiliate program'] : []),
  ] as string[],
  /** Only accounts that exist. Each needs a label and a full URL. */
  social: [] as { label: 'Instagram' | 'X' | 'Threads' | 'YouTube' | 'Pinterest' | 'TikTok'; url: string }[],
  /**
   * Claims about how the site works, shown on the home page. Every line must stay true.
   */
  methodClaims: [
    {
      icon: 'Receipt',
      title: 'Prices come from the official page',
      text: "Prices, trials and cancellation rules come from each company's own pages, with the source noted.",
    },
    {
      icon: 'CalendarCheck',
      title: 'Every price shows the day we checked it',
      text: 'A price older than 45 days hides itself and becomes a link to the current one.',
    },
    {
      icon: 'Headphones',
      title: 'Every book is checked on Audiobooks.com',
      text: 'Each book page says whether the audiobook is for sale there and when we looked.',
    },
    {
      icon: 'Scales',
      title: 'Partners never see a review before it goes live',
      text: 'Commissions pay the bills. They never buy a score or an early look.',
    },
  ] as const,
  /** OWNER_CONFIRM, for example "every Friday" */
  newsletterSchedule: 'TODO_OWNER',
  /** OWNER_CONFIRM, for example "within two working days" */
  replyTime: 'TODO_OWNER',
  /**
   * Codes from Google Search Console and Bing Webmaster Tools (the content value of the meta tag
   * each one gives you). Leave empty until you have them.
   */
  verification: { google: '', bing: '' },
  /** Country for prices shown on the site. */
  priceRegion: 'US',
} as const;

export const isPlaceholder = (value: string | null | undefined) =>
  !value || value.startsWith('TODO_OWNER');

/** The name to render. Falls back to the preview name while the real one is missing. */
export const siteName = isPlaceholder(site.name) ? site.previewName : site.name;

/** Local development stays on localhost, so links in test emails open the copy you are working on. */
export const siteUrl = isPlaceholder(site.domain) || process.env.NODE_ENV === 'development'
  ? process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  : `https://${site.domain}`;
