'use client'

import MainLayoutWrapper from '@/components/shared/MainLayoutWrapper'

export default function GlobalNotFoundPage() {
  return (
    <MainLayoutWrapper footerCms={null}>
      <main className='relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#F7FAFC] px-5 pt-[122px] pb-16'>
        <div className='pointer-events-none absolute -top-24 -left-16 h-72 w-72 rounded-full bg-[#00B093]/20 blur-3xl' />
        <div className='pointer-events-none absolute -right-24 bottom-8 h-80 w-80 rounded-full bg-[#111827]/10 blur-3xl' />

        <section className='relative w-full max-w-[980px] overflow-hidden rounded-[28px] border border-white/60 bg-white/80 px-6 py-10 text-center shadow-[0_24px_80px_rgba(17,24,39,0.12)] backdrop-blur-md md:px-10 md:py-14'>
          <div className='absolute inset-x-0 top-0 h-1 bg-linear-to-r from-transparent via-[#00B093] to-transparent' />

          <div className='mx-auto inline-flex items-center gap-2 rounded-full border border-[#00B093]/25 bg-[#ECFDF5] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#047857]'>
            <span className='inline-block h-2 w-2 rounded-full bg-[#10B981]' />{' '}
            eSIM Error 404
          </div>

          <div className='mt-7'>
            <p className='text-[56px] leading-none font-semibold tracking-[-0.03em] text-[#0F172A] md:text-[78px]'>
              404
            </p>
            <h1 className='mt-4 text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[#111827] md:text-[42px]'>
              Page not found
            </h1>
            <p className='mx-auto mt-4 max-w-[640px] text-[16px] leading-relaxed text-[#4B5563] md:text-[17px]'>
              The page you are looking for does not exist or has been moved.
            </p>
          </div>

          <a
            href='/'
            className='mt-9 inline-flex min-w-[190px] items-center justify-center gap-2 rounded-[12px] bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-primary/90'
          >
            Go to home <span aria-hidden='true'>{'->'}</span>
          </a>
        </section>
      </main>
    </MainLayoutWrapper>
  )
}
