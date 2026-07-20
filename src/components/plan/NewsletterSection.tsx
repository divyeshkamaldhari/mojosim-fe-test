'use client'

import React, { useState } from 'react'
import { Link } from '@/i18n/routing'
import { useSubscribeNewsletterMutation } from '@/store/api/newsletterApi'

const getApiErrorMessage = (err: unknown): string | null => {
  if (!err || typeof err !== 'object' || !('data' in err)) {
    return null
  }
  const data = (err as { data?: { error?: { message?: string | string[] } } })
    .data
  const message = data?.error?.message
  if (typeof message === 'string' && message.length > 0) {
    return message
  }
  if (Array.isArray(message) && message.length > 0) {
    return message.join(', ')
  }
  return null
}

const NewsletterSection = () => {
  const [email, setEmail] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [subscribeNewsletter, { isLoading }] = useSubscribeNewsletterMutation()

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError(null)
    setSuccessMessage(null)

    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      setFormError('Please enter your email address.')
      return
    }

    if (!termsAccepted) {
      setFormError('You must accept the terms and privacy policy.')
      return
    }

    try {
      const result = await subscribeNewsletter({
        email: trimmedEmail,
        terms_accepted: true,
      }).unwrap()
      setSuccessMessage(
        result.data?.message ?? 'Check your email for your 10% discount code.'
      )
      setEmail('')
      setTermsAccepted(false)
    } catch (err: unknown) {
      setFormError(
        getApiErrorMessage(err) ??
          'Something went wrong. Please try again later.'
      )
    }
  }

  return (
    <section className='w-full bg-white py-12 md:py-16 lg:py-24 flex flex-col items-center'>
      <div className='w-full max-w-[1335px] mx-auto  px-5'>
        <div className='bg-gradient-to-r from-[#CAFAFF] to-[#D8E1FE] rounded-[20px] py-[40px] sm:py-[48px] md:py-[56px] lg:py-[63px] px-[15px] flex flex-col items-center justify-center text-center'>
          <div className='max-w-[650px] w-full flex flex-col items-center'>
            <h2 className='font-lota font-normal text-[28px] sm:text-[32px] md:text-[36px] lg:text-[40px] leading-[1.2] tracking-[-0.02em] text-black text-center mb-[6px]'>
              Not the right time to travel yet? <br /> We'll be waiting with a{' '}
              <span className='text-[#FF063C]'>10% discount!</span>
            </h2>
            <p className='font-normal text-[16px] lg:text-[18px] leading-[100%] tracking-[0em] text-[#2C2D30] text-center mb-[17px]'>
              Subscribe to our newsletter and get your coupon for when the
              adventure begins.
            </p>

            <form
              onSubmit={handleSubmit}
              className='w-full max-w-[500px] flex flex-col items-center gap-4'
            >
              <input
                type='email'
                placeholder='Enter your email'
                value={email}
                onChange={event => setEmail(event.target.value)}
                disabled={isLoading}
                className='w-full bg-white outline-none rounded-[10px] py-[16px] px-[24px] font-normal text-[15px] leading-[100%] tracking-[0em] text-[#2C2D30] m-0 placeholder:text-[#727479] disabled:opacity-60'
                aria-label='Email address'
              />

              <label className='flex items-start md:items-center gap-3 cursor-pointer group'>
                <input
                  type='checkbox'
                  checked={termsAccepted}
                  onChange={event => setTermsAccepted(event.target.checked)}
                  disabled={isLoading}
                  className='mt-1 md:mt-0 rounded w-[20px] h-[20px] border border-[#ABCEDB] text-[#ff063c] focus:ring-[#ff063c] cursor-pointer disabled:opacity-60'
                />
                <span className='font-normal text-[15px] leading-[100%] tracking-[0em] text-[#47494D]'>
                  I have read and accept the{' '}
                  <Link href='/terms-of-service' className='underline'>
                    terms
                  </Link>{' '}
                  and{' '}
                  <Link href='/privacy-policy' className='underline'>
                    privacy policy
                  </Link>
                </span>
              </label>

              {formError ? (
                <p
                  className='w-full text-center text-[14px] text-[#FF063C]'
                  role='alert'
                >
                  {formError}
                </p>
              ) : null}

              {successMessage ? (
                <p
                  className='w-full text-center text-[14px] text-[#00B093]'
                  role='status'
                >
                  {successMessage}
                </p>
              ) : null}

              <button
                type='submit'
                disabled={isLoading}
                className='bg-[#FF063C] hover:bg-[#E00536] text-white font-semibold text-[15px] leading-[1.2] w-full max-w-[226px] py-[17px] px-[16px] rounded-[10px] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed'
              >
                {isLoading ? 'Sending...' : 'Get 10% off'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}

export default NewsletterSection
