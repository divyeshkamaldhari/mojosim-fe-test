'use client'

import type { ReactNode } from 'react'
import React, { useState } from 'react'
import { useTranslations } from 'next-intl'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import { Link } from '@/i18n/routing'

import { hasVisibleRichText } from '@/lib/has-visible-rich-text'
import { HomeFaqCms } from '@/interfaces/public-content.interface'
import { capitalizeFirstLetter } from '@/utils/string'

const STATIC_FAQ_COUNT = 12

/** Strip tags for tooltip / accessible full question when the row is visually truncated. */
function plainTextFromHtml(html: string): string {
  return html
    .replaceAll(/<[^>]+>/g, ' ')
    .replaceAll(/\s+/g, ' ')
    .trim()
}

interface FAQItemProps {
  question: ReactNode
  answer: ReactNode
  /** Full question text for native tooltip when the label is single-line truncated. */
  questionTitle?: string
}

const FAQItem: React.FC<FAQItemProps> = ({
  question,
  answer,
  questionTitle,
}) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div
      className={`border border-[#DEDEDE] rounded-[10px] overflow-hidden transition-all duration-500 ${
        isOpen
          ? 'border-primary/20 bg-primary/5 shadow-xl shadow-primary/5'
          : ''
      }`}
    >
      <button
        type='button'
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        title={questionTitle || undefined}
        className='w-full flex items-center gap-3 py-[16px] px-[16px] md:py-[20px] md:px-[24px] lg:py-[24px] lg:px-[32px] text-left transition-colors cursor-pointer group'
      >
        <div className='flex-1 min-w-0 text-[#2C2D30] font-normal text-[15px] sm:text-[16px] leading-normal line-clamp-2'>
          {question}
        </div>
        <div
          className={`shrink-0 w-8 h-8 min-w-8 rounded-full flex items-center justify-center transition-all duration-500 ${
            isOpen ? 'rotate-180' : ''
          }`}
        >
          <ExpandMoreIcon sx={{ fontSize: 24 }} aria-hidden />
        </div>
      </button>
      <div
        className={`transition-all duration-500 ease-in-out px-[16px] lg:px-6 overflow-hidden ${
          isOpen
            ? 'max-h-[min(2000px,80vh)] pb-[16px] md:pb-[16px] lg:pb-[20px] opacity-100'
            : 'max-h-0 opacity-0'
        }`}
      >
        <div className='min-w-0 text-[#2C2D30] font-normal text-[14px] md:text-[16px] leading-snug md:leading-[1.35] wrap-anywhere **:max-w-full **:wrap-anywhere [&_a]:wrap-break-word'>
          {answer}
        </div>
      </div>
    </div>
  )
}

type FAQSectionVariant = 'default' | 'reviews' | 'destinations'
type DestinationFaqTabKey =
  'destinationFaq' | 'aboutEsim' | 'howEsimWorks' | 'mojosimServices'

type FaqRow = {
  key: string
  question: ReactNode
  answer: ReactNode
  questionTitle: string
}

function buildDefaultFaqRows(
  cms: HomeFaqCms | null,
  t: ReturnType<typeof useTranslations<'FAQ'>>
): FaqRow[] {
  const raw = cms?.items
  const cmsItems = Array.isArray(raw) && raw.length > 0 ? raw : null

  if (!cmsItems) {
    return Array.from({ length: STATIC_FAQ_COUNT }, (_, i) => {
      const id = i + 1
      const q = t(`q${id}`)
      return {
        key: `static-${id}`,
        question: q,
        answer: t(`a${id}`),
        questionTitle: q,
      }
    })
  }

  return cmsItems.map((item, i) => {
    const qHtml = capitalizeFirstLetter(item.question?.trim() ?? '')
    const aHtml = capitalizeFirstLetter(item.answer?.trim() ?? '')
    const question = hasVisibleRichText(qHtml) ? (
      <span
        className='faq-cms-q min-w-0 max-w-full [&_p]:m-0 [&_p+p]:mt-0'
        dangerouslySetInnerHTML={{ __html: qHtml }}
      />
    ) : qHtml.length > 0 ? (
      qHtml
    ) : i < STATIC_FAQ_COUNT ? (
      t(`q${i + 1}`)
    ) : (
      ''
    )
    const answer = hasVisibleRichText(aHtml) ? (
      <div
        className='faq-cms-a [&_p]:m-0 [&_p+p]:mt-2 [&_a]:underline'
        dangerouslySetInnerHTML={{ __html: aHtml }}
      />
    ) : aHtml.length > 0 ? (
      aHtml
    ) : i < STATIC_FAQ_COUNT ? (
      t(`a${i + 1}`)
    ) : (
      ''
    )
    const questionTitle = hasVisibleRichText(qHtml)
      ? plainTextFromHtml(qHtml)
      : i < STATIC_FAQ_COUNT
        ? t(`q${i + 1}`)
        : typeof question === 'string'
          ? question
          : ''

    return { key: `cms-${i}`, question, answer, questionTitle }
  })
}

export default function FAQSection({
  variant = 'default',
  cms = null,
  destinationTabsCms,
}: Readonly<{
  variant?: FAQSectionVariant
  /** Published FAQ block (`homeFaq`/`planFaq`/`reviewFaq`) when variant supports CMS. */
  cms?: HomeFaqCms | null
  /** Destinations tabs FAQ blocks keyed by tab. */
  destinationTabsCms?: {
    destinationFaq?: HomeFaqCms | null
    aboutEsim: HomeFaqCms | null
    howEsimWorks: HomeFaqCms | null
    mojosimServices: HomeFaqCms | null
  }
}>) {
  const t = useTranslations('FAQ')
  const tReviews = useTranslations('ReviewsFAQ')
  const tDestinationTabs = useTranslations('DestinationFAQTabs')
  const [activeDestinationTab, setActiveDestinationTab] =
    useState<DestinationFaqTabKey>(
      destinationTabsCms?.destinationFaq ? 'destinationFaq' : 'aboutEsim'
    )

  const activeCms =
    variant === 'destinations'
      ? (destinationTabsCms?.[activeDestinationTab] ?? null)
      : cms

  const variantUsesCms =
    variant === 'default' || variant === 'reviews' || variant === 'destinations'
  const faqRows: FaqRow[] = variantUsesCms
    ? buildDefaultFaqRows(activeCms, t)
    : []

  const translationFaqData = Array.from(
    { length: STATIC_FAQ_COUNT },
    (_, i) => ({
      id: i + 1,
    })
  )
  const leftTranslation = translationFaqData.slice(0, 6)
  const rightTranslation = translationFaqData.slice(6, 12)

  const mid = Math.ceil(faqRows.length / 2)
  const leftCms = faqRows.slice(0, mid)
  const rightCms = faqRows.slice(mid)

  const cmsTitle = capitalizeFirstLetter(activeCms?.title?.trim() ?? '')
  const cmsSubtitle = capitalizeFirstLetter(activeCms?.subtitle?.trim() ?? '')

  const title =
    cmsTitle.length > 0 && !hasVisibleRichText(cmsTitle)
      ? cmsTitle
      : variant === 'reviews'
        ? hasVisibleRichText(cmsTitle)
          ? null
          : tReviews('title')
        : variant === 'destinations'
          ? hasVisibleRichText(cmsTitle)
            ? null
            : t('title')
          : variant === 'default' && hasVisibleRichText(cmsTitle)
            ? null
            : t('title')

  const subtitle =
    cmsSubtitle.length > 0 && !hasVisibleRichText(cmsSubtitle)
      ? cmsSubtitle
      : variant === 'reviews'
        ? hasVisibleRichText(cmsSubtitle)
          ? null
          : tReviews('subtitle')
        : variant === 'destinations'
          ? hasVisibleRichText(cmsSubtitle)
            ? null
            : t('subtitle')
          : variant === 'default' && hasVisibleRichText(cmsSubtitle)
            ? null
            : t('subtitle')

  const titleIsCmsHtml = variantUsesCms && hasVisibleRichText(cmsTitle)
  const subtitleIsCmsHtml = variantUsesCms && hasVisibleRichText(cmsSubtitle)

  return (
    <section className='w-full'>
      <div className='w-full max-w-[1335px] mx-auto px-5'>
        <div className='text-center mb-6 md:mb-8 lg:mb-11'>
          {titleIsCmsHtml ? (
            <h2
              className='font-normal text-[20px] md:text-[24px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-center text-black mb-[9px] faq-cms-title [&_p]:m-0 [&_p+p]:mt-2'
              dangerouslySetInnerHTML={{ __html: cmsTitle }}
            />
          ) : (
            <h2 className='font-normal text-[20px] md:text-[24px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-center text-black mb-[9px]'>
              {title}
            </h2>
          )}
          {subtitleIsCmsHtml ? (
            <div
              className='font-normal text-[16px] leading-[1.2] tracking-[0%] text-center text-[#2C2D30] faq-cms-subtitle [&_p]:m-0 [&_p+p]:mt-2'
              dangerouslySetInnerHTML={{ __html: cmsSubtitle }}
            />
          ) : (
            <p className='font-normal text-[16px] leading-[1.2] tracking-[0%] text-center text-[#2C2D30]'>
              {subtitle}
            </p>
          )}
          {variant === 'destinations' ? (
            <div className='mt-5 flex flex-wrap items-center justify-center gap-2'>
              {destinationTabsCms?.destinationFaq && (
                <button
                  type='button'
                  onClick={() => setActiveDestinationTab('destinationFaq')}
                  className={`rounded-[10px] font-semibold text-[14px] lg:text-[15px] leading-[1.2] border border-[#999999] px-[12px] md:px-[17px] lg:px-[34px] py-[11px] ${
                    activeDestinationTab === 'destinationFaq'
                      ? 'bg-[#46474A] text-white'
                      : 'bg-white text-[#717171]'
                  }`}
                >
                  {destinationTabsCms.destinationFaq.category ||
                    tDestinationTabs('destinationFaq')}
                </button>
              )}
              <button
                type='button'
                onClick={() => setActiveDestinationTab('aboutEsim')}
                className={`rounded-[10px] font-semibold text-[14px] lg:text-[15px] leading-[1.2] border border-[#999999] px-[12px] md:px-[17px] lg:px-[34px] py-[11px] ${
                  activeDestinationTab === 'aboutEsim'
                    ? 'bg-[#46474A] text-white'
                    : 'bg-white text-[#717171]'
                }`}
              >
                {tDestinationTabs('aboutEsim')}
              </button>
              <button
                type='button'
                onClick={() => setActiveDestinationTab('howEsimWorks')}
                className={`rounded-[10px] font-semibold text-[14px] lg:text-[15px] leading-[1.2] border border-[#999999] px-[12px] md:px-[17px] lg:px-[34px] py-[11px] ${
                  activeDestinationTab === 'howEsimWorks'
                    ? 'bg-[#46474A] text-white'
                    : 'bg-white text-[#717171]'
                }`}
              >
                {tDestinationTabs('howEsimWorks')}
              </button>
              <button
                type='button'
                onClick={() => setActiveDestinationTab('mojosimServices')}
                className={`rounded-[10px] font-semibold text-[14px] lg:text-[15px] leading-[1.2] border border-[#999999] px-[12px] md:px-[17px] lg:px-[34px] py-[11px] ${
                  activeDestinationTab === 'mojosimServices'
                    ? 'bg-[#46474A] text-white'
                    : 'bg-white text-[#717171]'
                }`}
              >
                {tDestinationTabs('mojosimService')}
              </button>
            </div>
          ) : null}
        </div>

        <div className='grid grid-cols-1 lg:grid-cols-2 gap-y-4 gap-x-[30px]'>
          {variantUsesCms ? (
            <>
              <div className='flex flex-col gap-y-4'>
                {leftCms.map(row => (
                  <FAQItem
                    key={row.key}
                    question={row.question}
                    answer={row.answer}
                    questionTitle={row.questionTitle}
                  />
                ))}
              </div>
              <div className='flex flex-col gap-y-4'>
                {rightCms.map(row => (
                  <FAQItem
                    key={row.key}
                    question={row.question}
                    answer={row.answer}
                    questionTitle={row.questionTitle}
                  />
                ))}
              </div>
            </>
          ) : (
            <>
              <div className='flex flex-col gap-y-4'>
                {leftTranslation.map(item => (
                  <FAQItem
                    key={item.id}
                    question={t(`q${item.id}`)}
                    answer={t(`a${item.id}`)}
                    questionTitle={t(`q${item.id}`)}
                  />
                ))}
              </div>
              <div className='flex flex-col gap-y-4'>
                {rightTranslation.map(item => (
                  <FAQItem
                    key={item.id}
                    question={t(`q${item.id}`)}
                    answer={t(`a${item.id}`)}
                    questionTitle={t(`q${item.id}`)}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {variant === 'reviews' ? (
          <div className='mt-8 flex justify-center'>
            <Link
              href='/faq'
              className='inline-flex items-center justify-center rounded-[10px] bg-primary text-white font-semibold text-[15px] leading-[1.2] tracking-normal max-w-[318px] w-full py-[17px] px-[15px] transition-colors hover:bg-primary/90'
            >
              {tReviews('cta')}
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  )
}
