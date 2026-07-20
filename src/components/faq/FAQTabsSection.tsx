'use client'

import { useEffect, useMemo, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'

import { API_CONFIG } from '@/config/api.config'
import { HomeFaqCms } from '@/interfaces/public-content.interface'
import { capitalizeFirstLetter } from '@/utils/string'
import {
  ABOUT_ESIM_FAQ_CONTENT_KEY,
  DESTINATION_FAQ_CONTENT_KEY,
  HOME_FAQ_CONTENT_KEY,
  HOW_ESIM_WORKS_FAQ_CONTENT_KEY,
  MOJOSIM_SERVICES_FAQ_CONTENT_KEY,
  PLAN_FAQ_CONTENT_KEY,
  REVIEW_FAQ_CONTENT_KEY,
} from '@/constants/public-content'

interface FaqItem {
  readonly question: string
  readonly answer: string
}

function hasHtmlMarkup(value: string): boolean {
  return /<[^>]+>/.test(value)
}

type FaqCategory = {
  key: string
  sourceKey: (typeof FAQ_CATEGORY_KEYS)[number]
  label: string
  title: string
  subtitle: string
  items: FaqItem[]
}

type FaqContentApiResponse = {
  data?: {
    value?: HomeFaqCms
  }
}

const FAQ_CATEGORY_KEYS = [
  HOME_FAQ_CONTENT_KEY,
  PLAN_FAQ_CONTENT_KEY,
  REVIEW_FAQ_CONTENT_KEY,
  DESTINATION_FAQ_CONTENT_KEY,
  ABOUT_ESIM_FAQ_CONTENT_KEY,
  HOW_ESIM_WORKS_FAQ_CONTENT_KEY,
  MOJOSIM_SERVICES_FAQ_CONTENT_KEY,
] as const

function makeTabKey(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/(^-|-$)/g, '')
}

async function fetchFaqCategory(
  key: string,
  locale: string
): Promise<HomeFaqCms | null> {
  const baseUrl = API_CONFIG.BASE_URL.replace(/\/$/, '')
  const url = `${baseUrl}/content/${encodeURIComponent(key)}?locale=${encodeURIComponent(locale)}`

  try {
    const res = await fetch(url)
    if (!res.ok) return null
    const json = (await res.json()) as FaqContentApiResponse
    return json?.data?.value ?? null
  } catch {
    return null
  }
}

function FAQAccordionItem({
  question,
  answer,
}: Readonly<{
  question: string
  answer: string
}>) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div
      className={`overflow-hidden rounded-[10px] border border-[#DEDEDE] transition-all duration-500 ${
        isOpen
          ? 'border-primary/20 bg-primary/5 shadow-xl shadow-primary/5'
          : ''
      }`}
    >
      <button
        type='button'
        onClick={() => setIsOpen(!isOpen)}
        className='group flex w-full cursor-pointer items-center justify-between px-[16px] py-[16px] text-left transition-colors md:px-[24px] md:py-[20px] lg:px-[32px] lg:py-[24px]'
      >
        {hasHtmlMarkup(question) ? (
          <span
            className='text-[16px] font-normal leading-[1.2] text-[#2C2D30] [&_p]:m-0 [&_p]:inline'
            dangerouslySetInnerHTML={{ __html: question }}
          />
        ) : (
          <span className='text-[16px] font-normal leading-[1.2] text-[#2C2D30]'>
            {question}
          </span>
        )}
        <div
          className={`flex h-8 w-8 min-w-8 items-center justify-center rounded-full transition-all duration-500 ${
            isOpen ? 'rotate-180' : ''
          }`}
        >
          <ExpandMoreIcon sx={{ fontSize: 24 }} />
        </div>
      </button>
      <div
        className={`overflow-hidden px-[16px] transition-all duration-500 ease-in-out lg:px-6 ${
          isOpen
            ? 'max-h-[500px] pb-[16px] opacity-100 lg:pb-[20px]'
            : 'max-h-0 opacity-0'
        }`}
      >
        {hasHtmlMarkup(answer) ? (
          <div
            className='text-[14px] font-normal leading-[1.2] text-[#2C2D30] md:text-[16px] [&_p]:m-0 [&_p+p]:mt-2 [&_a]:underline'
            dangerouslySetInnerHTML={{ __html: answer }}
          />
        ) : (
          <p className='text-[14px] font-normal leading-[1.2] text-[#2C2D30] md:text-[16px]'>
            {answer}
          </p>
        )}
      </div>
    </div>
  )
}

export default function FAQTabsSection() {
  const t = useTranslations('FAQTabsPage')
  const locale = useLocale()
  const [activeTab, setActiveTab] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)
  const [categories, setCategories] = useState<FaqCategory[]>([])

  useEffect(() => {
    let isMounted = true

    const loadFaqTabs = async () => {
      setIsLoading(true)
      const blocks = await Promise.all(
        FAQ_CATEGORY_KEYS.map(key => fetchFaqCategory(key, locale))
      )

      if (!isMounted) return

      const nextCategories: FaqCategory[] = []
      blocks.forEach((block, idx) => {
        if (!block || !Array.isArray(block.items) || block.items.length === 0)
          return
        const sourceKey = FAQ_CATEGORY_KEYS[idx]
        const label = block.category?.trim() || block.title?.trim() || sourceKey
        const key = makeTabKey(`${sourceKey}-${label}`)

        nextCategories.push({
          key,
          sourceKey,
          label,
          title: capitalizeFirstLetter(block.title?.trim() || ''),
          subtitle: capitalizeFirstLetter(block.subtitle?.trim() || ''),
          items: block.items.map(item => ({
            question: capitalizeFirstLetter(item.question),
            answer: capitalizeFirstLetter(item.answer),
          })),
        })
      })

      setCategories(nextCategories)
      setActiveTab(prev =>
        prev && nextCategories.some(c => c.key === prev)
          ? prev
          : nextCategories[0]?.key || ''
      )
      setIsLoading(false)
    }

    void loadFaqTabs()

    return () => {
      isMounted = false
    }
  }, [locale])

  const tabs = useMemo(
    () =>
      categories.map(category => ({
        key: category.key,
        sourceKey: category.sourceKey,
        label: category.label,
      })),
    [categories]
  )

  const faqItems = useMemo(
    () => categories.find(category => category.key === activeTab)?.items ?? [],
    [activeTab, categories]
  )
  const activeCategory = useMemo(
    () => categories.find(category => category.key === activeTab) ?? null,
    [activeTab, categories]
  )
  const sectionTitle = activeCategory?.title || t('title')
  const sectionSubtitle = activeCategory?.subtitle || t('subtitle')

  const splitIndex = Math.ceil(faqItems.length / 2)
  const leftColumn = faqItems.slice(0, splitIndex)
  const rightColumn = faqItems.slice(splitIndex)

  return (
    <section className='w-full'>
      <div className='mx-auto w-full max-w-[1335px] px-5'>
        <div className='mb-6 text-center md:mb-8 lg:mb-11'>
          {hasHtmlMarkup(sectionTitle) ? (
            <h1
              className='mb-[9px] text-center text-[20px] font-normal leading-[1.2] tracking-[-0.02em] text-black md:text-[24px] lg:text-[30px] [&_p]:m-0 [&_p+p]:mt-2'
              dangerouslySetInnerHTML={{ __html: sectionTitle }}
            />
          ) : (
            <h1 className='mb-[9px] text-center text-[20px] font-normal leading-[1.2] tracking-[-0.02em] text-black md:text-[24px] lg:text-[30px]'>
              {sectionTitle}
            </h1>
          )}
          {hasHtmlMarkup(sectionSubtitle) ? (
            <div
              className='text-center text-[16px] font-normal leading-[1.2] text-[#2C2D30] [&_p]:m-0 [&_p+p]:mt-2'
              dangerouslySetInnerHTML={{ __html: sectionSubtitle }}
            />
          ) : (
            <p className='text-center text-[16px] font-normal leading-[1.2] text-[#2C2D30]'>
              {sectionSubtitle}
            </p>
          )}

          <div className='mt-5 -mx-5 px-5 overflow-x-auto'>
            <div className='mx-auto flex w-max min-w-full flex-nowrap items-center justify-center gap-2 sm:flex-wrap sm:w-auto sm:min-w-0'>
              {tabs.map(tab => (
                <button
                  key={tab.key}
                  type='button'
                  onClick={() => setActiveTab(tab.key)}
                  className={`shrink-0 rounded-[10px] border px-[12px] py-[11px] text-[13px] font-semibold leading-[1.2] transition-all sm:text-[14px] lg:px-[26px] lg:text-[15px] ${
                    activeTab === tab.key
                      ? 'border-[#46474A] bg-[#46474A] text-white shadow-md'
                      : 'border-[#999999] bg-white text-[#717171] hover:bg-gray-50 hover:border-gray-400'
                  }`}
                  value={tab.label}
                  aria-label={`${tab.label} FAQ tab`}
                  data-content-key={tab.sourceKey}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {!isLoading && faqItems.length === 0 ? (
          <p className='text-center text-[15px] text-[#717171]'>
            No FAQ items found.
          </p>
        ) : null}

        <div className='grid grid-cols-1 gap-y-4 gap-x-[30px] lg:grid-cols-2'>
          <div className='flex flex-col gap-y-4'>
            {leftColumn.map(item => (
              <FAQAccordionItem
                key={item.question}
                question={item.question}
                answer={item.answer}
              />
            ))}
          </div>
          <div className='flex flex-col gap-y-4'>
            {rightColumn.map(item => (
              <FAQAccordionItem
                key={item.question}
                question={item.question}
                answer={item.answer}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
