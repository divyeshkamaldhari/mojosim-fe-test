import { DestinationsDataProvider } from '@/components/destinations/DestinationsDataProvider'
import EsimPricingCalculator from '@/components/destinations/EsimPricingCalculator'
import type { Metadata } from 'next'

// eslint-disable-next-line react-refresh/only-export-components
export async function generateMetadata({
  params,
}: Readonly<{
  params: Promise<{ regionName: string }>
}>): Promise<Metadata> {
  const { regionName } = await params
  const decoded = (() => {
    try {
      return decodeURIComponent(regionName)
    } catch {
      return regionName
    }
  })()
  return {
    title: `eSIM prices for ${decoded}`,
  }
}

export default async function RegionalPricingPage({
  params,
}: Readonly<{
  params: Promise<{ regionName: string }>
}>) {
  const { regionName } = await params
  const decoded = (() => {
    try {
      return decodeURIComponent(regionName)
    } catch {
      return regionName
    }
  })()

  return (
    <div className='flex min-h-screen w-full flex-col bg-white pt-[122px]'>
      <DestinationsDataProvider>
        <div className='mx-auto w-full max-w-[1100px] px-4 py-10'>
          <div className='w-full flex flex-col border border-[#BBCFD7] bg-[#EEFAFF] p-[15px] md:p-[20px] lg:p-[30px] rounded-[12px] lg:rounded-[20px]'>
            <EsimPricingCalculator initialRegionQuery={decoded} />
          </div>
        </div>
      </DestinationsDataProvider>
    </div>
  )
}
