import { TERMS_SECTIONS_PART_1 } from './sections-part1'
import { TERMS_SECTIONS_PART_2 } from './sections-part2'
import { TERMS_SECTIONS_PART_3 } from './sections-part3'
import type { TermsSection } from './types'

export type { TermsClause, TermsSection } from './types'

export const TERMS_OF_SERVICE_SECTIONS: readonly TermsSection[] = [
  ...TERMS_SECTIONS_PART_1,
  ...TERMS_SECTIONS_PART_2,
  ...TERMS_SECTIONS_PART_3,
]
