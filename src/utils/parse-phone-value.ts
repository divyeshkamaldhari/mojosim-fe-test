import {
  COUNTRIES_WITH_DIAL_CODES,
  type CountryDialCodeOption,
} from '@/constants/countries-with-dial-codes'

export const parsePhoneValue = (
  value: string = '',
  defaultCountryCode: string = 'US'
): { country: CountryDialCodeOption; number: string } => {
  const cleanVal = (value || '').trim()
  const fallbackCountry =
    COUNTRIES_WITH_DIAL_CODES.find(c => c.code === defaultCountryCode) ??
    COUNTRIES_WITH_DIAL_CODES.find(c => c.code === 'US')!

  if (!cleanVal.startsWith('+')) {
    return {
      country: fallbackCountry,
      number: cleanVal,
    }
  }

  let matchedCountry: CountryDialCodeOption | null = null
  let longestPrefixLength = 0

  for (const countryOption of COUNTRIES_WITH_DIAL_CODES) {
    const normalizedDial = countryOption.dialCode.replace(/-/g, '')
    if (
      (cleanVal.startsWith(countryOption.dialCode) &&
        countryOption.dialCode.length > longestPrefixLength) ||
      (cleanVal.startsWith(normalizedDial) &&
        normalizedDial.length > longestPrefixLength)
    ) {
      matchedCountry = countryOption
      longestPrefixLength = Math.max(
        countryOption.dialCode.length,
        normalizedDial.length
      )
    }
  }

  const country = matchedCountry ?? fallbackCountry
  const matchedPrefix = cleanVal.startsWith(country.dialCode)
    ? country.dialCode
    : cleanVal.substring(0, longestPrefixLength)
  const number = cleanVal.substring(matchedPrefix.length).trim()

  return { country, number }
}
