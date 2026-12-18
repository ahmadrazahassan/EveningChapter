import type {
  AffiliateLink, Book, BookReview, Comparison, Faq, Genre, Guide, ListenStyle, Person, Plan, Service,
} from '../schemas';

/** Everything the site can show, drafts included. Filtering happens in lib/data/index.ts. */
export type ContentBundle = {
  services: Service[];
  plans: Plan[];
  books: Book[];
  reviews: BookReview[];
  genres: Genre[];
  /** Guides, lists and blog posts together. */
  guides: Guide[];
  people: Person[];
  comparisons: Comparison[];
  faqs: Faq[];
  listenStyles: ListenStyle[];
  affiliateLinks: AffiliateLink[];
};
