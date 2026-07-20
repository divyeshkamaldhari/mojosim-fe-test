export type AboutTeamTestimonialsCms = {
  title: string
  subtitle: string
  items: { videoUrl: string }[]
}

export type ReviewHeroTabCms = {
  key: string
  label: string
}

export type ReviewHeroReviewCms = {
  avatarUrl: string
  name: string
  date: string
  rating: number
  text: string
  category: string
}

export type ReviewHeroCms = {
  title: string
  subtitle: string
  tabs: ReviewHeroTabCms[]
  activeTab: string
  reviews: ReviewHeroReviewCms[]
}

export type TermsConditionsCms = {
  content: string
}

export type GlobalFooterLinkItemCms = {
  label: string
  url: string
}

export type GlobalFooterAppLinkItemCms = {
  platform: string
  label: string
  url: string
}

export type GlobalFooterLinkGroupCms = {
  title: string
  links: GlobalFooterLinkItemCms[]
}

export type GlobalFooterSocialLinkItemCms = {
  platform: string
  url: string
}

export type GlobalFooterCms = {
  logoUrl: string
  aboutText: string
  appLinks: GlobalFooterAppLinkItemCms[]
  linkGroups: GlobalFooterLinkGroupCms[]
  contact: {
    email: string
    phone: string
  }
  socialLinks: GlobalFooterSocialLinkItemCms[]
  bottomBar: {
    copyrightText: string
    legalNoteText: string
  }
}

export type AboutHeroTeamMemberCms = {
  imageUrl: string
  name: string
  role: string
}

export type AboutHeroCms = {
  eyebrow: string
  heading: string
  headingHighlight: string
  teamMembers: AboutHeroTeamMemberCms[]
}

export type HomeHeroCms = {
  headline: string
  subheadline: string
  description: string
  searchForm: {
    destinationPlaceholder: string
    daysPlaceholder: string
    buttonLabel: string
  }
  media: {
    heroPrimaryImageUrl: string
    heroBackgroundImageUrl: string
  }
}
export type HomeHighlightsFeatureItemCms = {
  iconUrl: string
  title: string
  description: string
}

export type HomeHighlightsCms = {
  items: HomeHighlightsFeatureItemCms[]
}

export type HomePromoHighlightCms = {
  iconUrl: string
  label: string
}

export type HomeFeaturedPromoCardOneCms = {
  title: string
  subtitle: string
  description: string
  cta: { label: string; url: string }
  highlights: HomePromoHighlightCms[]
  media: { cardImageUrl: string }
}

export type HomeFeaturedPromoCardTwoCms = {
  title: string
  description: string
  cta: { label: string; url: string }
  highlights: HomePromoHighlightCms[]
  media: { cardImageUrl: string }
}

export type HomeStepsItemCms = {
  iconUrl: string
  description: string
}

export type HomeStepsCms = {
  items: HomeStepsItemCms[]
}

export type HomeBenefitsGridItemCms = {
  iconUrl: string
  title: string
  description: string
}

export type HomeBenefitsGridCms = {
  heading: string
  items: HomeBenefitsGridItemCms[]
  cta: { label: string; url: string }
}

export type HomeEcoBannerHighlightCms = {
  iconUrl: string
  label: string
}

export type HomeEcoBannerCms = {
  heading: string
  description: string
  highlights: HomeEcoBannerHighlightCms[]
  cta: { label: string; url: string }
  media: { logoMarkUrl: string }
}

export type HomeFaqItemCms = {
  question: string
  answer: string
}

export type HomeFaqCms = {
  title: string
  subtitle: string
  category: string
  items: HomeFaqItemCms[]
}

export type ContactHeroCms = {
  title: string
  description: string
  media: {
    heroImageUrl: string
  }
}

export type ContactWayItemCms = {
  iconUrl: string
  title: string
  subtitle: string
  link: string
}

export type ContactWayCms = {
  title: string
  subtitle: string
  items: ContactWayItemCms[]
}

export type DestinationWhyChooseUsColumnCms = {
  key: string
  label: string
}

export type DestinationWhyChooseUsRowCms = {
  label: string
  icon: string
  values: boolean[]
}

export type DestinationWhyChooseUsCms = {
  title: string
  subtitle: string
  columns: DestinationWhyChooseUsColumnCms[]
  rows: DestinationWhyChooseUsRowCms[]
}

export type DestinationSupportBannerCms = {
  title: string
  description: string
  cta: { label: string; url: string }
  media: { illustrationUrl: string }
}
