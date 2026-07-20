import { TERMS_OF_SERVICE_SECTIONS } from '@/content/terms-of-service'
import { Link } from '@/i18n/routing'
import { hasVisibleRichText } from '@/lib/has-visible-rich-text'

type TermsOfServiceContentProps = Readonly<{
  /** Published `termsConditionsContent` HTML; falls back to static legal sections when empty. */
  cmsHtml?: string | null
}>

export default function TermsOfServiceContent({
  cmsHtml = null,
}: TermsOfServiceContentProps) {
  const useCmsHtml = hasVisibleRichText(cmsHtml)

  return (
    <section className='pb-[40px] md:pb-[50px] lg:pb-[75px] pt-8 md:pt-12'>
      <div className='w-full max-w-[1335px] mx-auto  px-5'>
        <article className='mx-auto w-full max-w-[1090px]'>
          {useCmsHtml ? (
            <div
              className='legal-terms-cms text-[#464646] [&_h1]:font-normal [&_h1]:text-[26px] md:[&_h1]:text-[30px] [&_h1]:leading-[1.2] [&_h1]:tracking-[-0.02em] [&_h1]:text-black [&_h1]:mb-[12px] [&_h2]:font-normal [&_h2]:text-[22px] md:[&_h2]:text-[24px] lg:[&_h2]:text-[30px] [&_h2]:leading-[1.2] [&_h2]:tracking-[-0.02em] [&_h2]:text-black [&_h2]:mb-[10px] lg:[&_h2]:mb-[15px] [&_h3]:font-semibold [&_h3]:text-[18px] md:[&_h3]:text-[20px] [&_h3]:leading-[1.25] [&_p]:font-normal [&_p]:text-[14px] md:[&_p]:text-[16px] lg:[&_p]:text-[17px] [&_p]:leading-[1.3] [&_p]:tracking-normal [&_p]:text-[#464646] [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&>*+*]:mt-4'
              dangerouslySetInnerHTML={{ __html: cmsHtml! }}
            />
          ) : (
            <div className='space-y-[20px] sm:space-y-[24px] md:space-y-[30px]'>
              {TERMS_OF_SERVICE_SECTIONS.map(section => (
                <section
                  key={section.heading}
                  aria-labelledby={`heading-${sectionKey(section.heading)}`}
                >
                  <h2
                    id={`heading-${sectionKey(section.heading)}`}
                    className='font-normal text-[22px] md:text-[24px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-black mb-[10px] lg:mb-[15px]'
                  >
                    {section.heading}
                  </h2>
                  <div className='space-y-3'>
                    {section.clauses.map((clause, index) => (
                      <ClauseRow
                        key={`${section.heading}-${clause.ref}-${index}`}
                        heading={section.heading}
                        refText={clause.ref}
                        body={clause.body}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </article>
      </div>
    </section>
  )
}

type ClauseRowProps = Readonly<{
  heading: string
  refText: string
  body: string
}>

function ClauseRow({ heading, refText, body }: ClauseRowProps) {
  const isLoyaltyProgramSection =
    heading === 'Terms and Conditions of the Loyalty Program'
  const isLoyaltySubTitle =
    isLoyaltyProgramSection &&
    (refText === 'Introduction' ||
      refText === 'Holafly Travel Club' ||
      refText === 'Referrals')
  const isLoyaltyBulletItem =
    isLoyaltyProgramSection &&
    (refText === 'Conversion' || refText === 'Accumulation')
  const suppressColonForRef =
    isLoyaltyProgramSection && (refText === 'Tiers' || refText === 'Cashback')

  if (isLoyaltySubTitle) {
    return (
      <div className='space-y-2'>
        <h3 className='font-semibold text-[18px] md:text-[20px] leading-[1.25] tracking-normal text-[#2C2D30]'>
          {refText}
        </h3>
        <p className='font-normal text-[14px] md:text-[16px] lg:text-[17px] leading-[1.3] tracking-normal text-[#464646]'>
          {renderClauseBody(heading, refText, body)}
        </p>
      </div>
    )
  }

  if (isLoyaltyBulletItem) {
    return (
      <p className='relative ml-[2px] pl-[18px] font-normal text-[14px] md:text-[16px] lg:text-[17px] leading-[1.45] tracking-normal text-[#464646]'>
        <span className='absolute left-[2px] top-[0.63em] h-[4px] w-[4px] rounded-full bg-[#464646]' />
        <span className='font-normal text-[#464646] mr-[5px]'>{refText}:</span>
        {renderClauseBody(heading, refText, body)}
      </p>
    )
  }

  return (
    <p
      className={`font-normal text-[14px] md:text-[16px] lg:text-[17px] leading-[1.3] tracking-normal text-[#464646] ${refText === '' ? 'whitespace-pre-line' : ''}`}
    >
      {refText ? (
        <>
          <span className='font-normal text-[#464646] mr-[4px]'>
            {refText}
            {refText.includes('.') || /^\d/.test(refText)
              ? '.'
              : suppressColonForRef
                ? ''
                : ':'}
          </span>
          {renderClauseBody(heading, refText, body)}
        </>
      ) : (
        renderClauseBody(heading, refText, body)
      )}
    </p>
  )
}

function renderClauseBody(heading: string, ref: string, body: string) {
  if (heading === '2. Registration' && ref === '2.1') {
    return (
      <>
        The User may register to purchase an eSIM through our Application. The
        User must accept the Terms of Use to register and purchase an eSIM.
        mojoSim&apos;s{' '}
        <Link href='/privacy-policy' className='underline'>
          Privacy Policy
        </Link>{' '}
        and{' '}
        <Link href='/cookies-policy' className='underline'>
          Cookies Policy
        </Link>{' '}
        are displayed on the Application when the User registers to purchase an
        eSIM.
      </>
    )
  }

  if (heading === '13. Data Protection' && ref === '13.2') {
    return (
      <>
        For further information on how Users&apos; Personal Data are used or for
        any queries in relation to how we may process your Personal Data, please
        see our{' '}
        <Link href='/privacy-policy' className='underline'>
          Privacy Policy
        </Link>{' '}
        and our{' '}
        <Link href='/cookies-policy' className='underline'>
          Cookies Policy
        </Link>
        .
      </>
    )
  }

  if (heading === '19. mojoSim Contact Details' && ref === '') {
    return (
      <>
        For more information, you can reach our team through the following
        channels:
        <br />
        Customer Support:{' '}
        <Link href='mailto:support@mojosim.com' className='underline'>
          support@mojosim.com
        </Link>
        <br />
        WhatsApp:{' '}
        <Link
          href='https://wa.me/16613848482'
          className='underline'
          target='_blank'
        >
          +1 661 384 8482
        </Link>{' '}
        or just click the red pop-up in the bottom right-hand corner of this
        page.
        <br />
        Business enquiries should be sent to:{' '}
        <Link href='mailto:b2b@mojosim.com' className='underline'>
          b2b@mojosim.com
        </Link>
        <br />
        Affiliation and content creation enquiries:{' '}
        <Link href='mailto:creators@mojosim.com' className='underline'>
          creators@mojosim.com
        </Link>{' '}
        Legal enquiries:{' '}
        <Link href='mailto:legal@group.mojosim.com' className='underline'>
          legal@group.mojosim.com
        </Link>
      </>
    )
  }

  return body
}

function sectionKey(heading: string) {
  return heading
    .replaceAll(/\s+/g, '-')
    .replaceAll(/[^\w-]/g, '')
    .toLowerCase()
}
