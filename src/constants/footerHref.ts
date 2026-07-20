const footerHrefMap: Record<string, string> = {
  about: '/about',
  'about us': '/about',
  // 'travel club': '/travel-club',
  affiliate: '/affiliates',
  partners: '/affiliates',
  // business: '/business',
  blog: '/blog',
  plans: '/plans',
  reviews: '/reviews',
  'contact us': '/contact',
  terms: '/terms-of-service',
  legal: '/legal',
  destinations: '/destinations',
  interest: '/interest',
  faqs: '/faq',
}

/**
 * Keys match `Footer.sections.destinations.links` in messages (stable across locales).
 */
export const footerDestinationLinksByKey: Record<string, string> = {
  usa: '/destinations?country=US',
  europe: '/destinations?country=DE',
  japan: '/destinations?country=JP',
  canada: '/destinations?country=CA',
  india: '/destinations?country=IN',
  china: '/destinations?country=CN',
  all: '/destinations/esim-global',
}

export default footerHrefMap
