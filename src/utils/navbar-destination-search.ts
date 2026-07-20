import { PATH_LIST } from '@/constants/pathlist'
import type { Destination } from '@/constants/destinations'
import { dedupeLocalDestinationRows } from '@/utils/dedupeLocalDestinations'
import { DESTINATION_PLAN_ID_PARAM } from '@/utils/destinationCountry'
import {
  isUnlimitedPlanRow,
  type DestinationDataMode,
} from '@/utils/destinationDataMode'
import {
  buildSelectedPlanSlug,
  countryNameToSlug,
  REGION_URL_PREFIX,
  slugifyDestinationName,
} from '@/utils/destinationSlug'
import { isIsoCountryCode } from '@/utils/providerCountryCode'

export type AvailableDestinationsResponse = {
  success?: boolean
  data?: {
    local?: Array<{
      country_code: string | null
      country_name: string | null
      flag_url?: string | null
    }>
    regional?: Array<{ region_name: string | null; flag_url?: string | null }>
    global?: Array<{ region_name: string | null; flag_url?: string | null }>
  }
}

export type NavbarDestinationOption = Destination & {
  countryCode: string
  flagUrl: string | null
}

export type NavbarPlanSearchItem = {
  id: number
  name: string
  data_label: string | null
  validity_days: number
  price: string
  currency: string
  plan_type: string
  region_name: string | null
  flag_url?: string | null
}

export function planSearchDestinationLabel(plan: NavbarPlanSearchItem): string {
  const region = plan.region_name?.trim()
  if (plan.plan_type === 'global') {
    return region || 'Global'
  }
  if (plan.plan_type === 'regional') {
    return region || 'Regional'
  }
  return region || 'Local'
}

export function planSearchFlagProps(plan: NavbarPlanSearchItem): {
  countryCode: string
  flagUrl: string | null
  label: string
} {
  const label = planSearchDestinationLabel(plan)
  return {
    countryCode: '',
    flagUrl: plan.flag_url?.trim() || null,
    label,
  }
}

export function resolvePlanSearchFlagProps(
  plan: NavbarPlanSearchItem,
  locations: NavbarDestinationOption[]
): ReturnType<typeof planSearchFlagProps> {
  const base = planSearchFlagProps(plan)
  if (base.flagUrl) {
    return base
  }

  const label = base.label.toLowerCase()
  const match = locations.find(
    location => location.name.trim().toLowerCase() === label
  )
  if (!match) {
    return base
  }

  return {
    countryCode:
      match.countryCode ||
      (isIsoCountryCode(match.id) ? match.id : base.countryCode),
    flagUrl: match.flagUrl,
    label: base.label,
  }
}

function normalizeDestinationLabel(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) return trimmed
  if (trimmed.toLowerCase() === 'regional') return 'Local'
  return trimmed
}

function normalizeCountryCode(code: string): string {
  const upper = code.trim().toUpperCase()
  return upper === 'UK' ? 'GB' : upper
}

export function mapAvailableDestinationsToOptions(
  payload: AvailableDestinationsResponse
): NavbarDestinationOption[] {
  const local = Array.isArray(payload.data?.local) ? payload.data.local : []
  const regional = Array.isArray(payload.data?.regional)
    ? payload.data.regional
    : []
  const global = Array.isArray(payload.data?.global) ? payload.data.global : []

  const options: NavbarDestinationOption[] = []
  const seen = new Set<string>()

  for (const row of global) {
    const name = normalizeDestinationLabel(row.region_name ?? '')
    if (!name || seen.has('global')) continue
    seen.add('global')
    options.push({
      id: 'global',
      name,
      countryCode: '',
      flagUrl: row.flag_url?.trim() || null,
    })
  }

  for (const row of regional) {
    const name = normalizeDestinationLabel(row.region_name ?? '')
    const slug = slugifyDestinationName(name)
    if (!name || !slug || seen.has(`region:${slug}`)) continue
    seen.add(`region:${slug}`)
    options.push({
      id: slug,
      name,
      countryCode: '',
      flagUrl: row.flag_url?.trim() || null,
    })
  }

  for (const row of dedupeLocalDestinationRows(local)) {
    const name = normalizeDestinationLabel(row.country_name ?? '')
    const codeRaw = row.country_code?.trim() ?? ''
    const code = codeRaw ? normalizeCountryCode(codeRaw) : ''
    if (!name || !code || seen.has(code)) continue

    seen.add(code)
    options.push({
      id: code,
      name,
      countryCode: code,
      flagUrl: row.flag_url?.trim() || null,
    })
  }

  return options
}

export function destinationMenuHref(dest: Destination): string {
  if (dest.id === 'global') {
    return `${PATH_LIST.DESTINATIONS}/${REGION_URL_PREFIX}global`
  }
  if (isIsoCountryCode(dest.id)) {
    return `${PATH_LIST.DESTINATIONS}/${REGION_URL_PREFIX}${countryNameToSlug(
      dest.name
    )}`
  }
  const regionSlug = slugifyDestinationName(dest.name)
  return regionSlug
    ? `${PATH_LIST.DESTINATIONS}/${REGION_URL_PREFIX}${regionSlug}`
    : PATH_LIST.DESTINATIONS
}

function planDataMode(plan: NavbarPlanSearchItem): DestinationDataMode {
  return isUnlimitedPlanRow({
    data_label: plan.data_label,
  })
    ? 'unlimited'
    : 'standard'
}

function planDestinationBasePath(
  plan: NavbarPlanSearchItem,
  searchQuery: string
): string {
  if (plan.plan_type === 'global') {
    return `${PATH_LIST.DESTINATIONS}/${REGION_URL_PREFIX}global`
  }

  if (plan.plan_type === 'regional' && plan.region_name) {
    const regionSlug = slugifyDestinationName(plan.region_name)
    if (regionSlug) {
      return `${PATH_LIST.DESTINATIONS}/${REGION_URL_PREFIX}${regionSlug}`
    }
  }

  const querySlug = countryNameToSlug(searchQuery.trim())
  if (querySlug) {
    return `${PATH_LIST.DESTINATIONS}/${REGION_URL_PREFIX}${querySlug}`
  }

  if (plan.region_name) {
    const regionSlug = slugifyDestinationName(plan.region_name)
    if (regionSlug) {
      return `${PATH_LIST.DESTINATIONS}/${REGION_URL_PREFIX}${regionSlug}`
    }
  }

  return PATH_LIST.DESTINATIONS
}

export function planSearchResultHref(
  plan: NavbarPlanSearchItem,
  searchQuery: string
): string {
  const base = planDestinationBasePath(plan, searchQuery)
  const planSlug = buildSelectedPlanSlug({ planName: plan.name })
  const params = new URLSearchParams()
  params.set(DESTINATION_PLAN_ID_PARAM, String(plan.id))
  params.set('data', planDataMode(plan))
  const path = planSlug.length > 0 ? `${base}/${planSlug}` : base
  return `${path}?${params.toString()}`
}
