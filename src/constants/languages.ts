export type LanguageConfig = {
  id: string
  code: string
  currency: string
  symbol: string
  countryCode: string
  label: string
}

export const LANGUAGES: LanguageConfig[] = [
  // {
  //   id: 'en-eur',
  //   code: 'EN',
  //   currency: 'EUR',
  //   symbol: '€',
  //   countryCode: 'GB',
  //   label: 'English - EUR (€)',
  // },
  {
    id: 'en-usd',
    code: 'EN',
    currency: 'USD',
    symbol: '$',
    countryCode: 'US',
    label: 'English - USD ($)',
  },
  // {
  //   id: 'fr-eur',
  //   code: 'FR',
  //   currency: 'EUR',
  //   symbol: '€',
  //   countryCode: 'FR',
  //   label: 'Français - EUR (€)',
  // },
  // {
  //   id: 'es-eur',
  //   code: 'ES',
  //   currency: 'EUR',
  //   symbol: '€',
  //   countryCode: 'ES',
  //   label: 'Español - EUR (€)',
  // },
]
