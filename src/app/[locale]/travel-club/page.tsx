import { notFound } from 'next/navigation'

// Temporarily disabled — Travel Club page
// import { useTranslations } from 'next-intl'
//
// export default function TravelClubPage() {
//   const t = useTranslations('TravelClubPage')
//
//   return (
//     <div className='min-h-screen flex flex-col items-center justify-center bg-white px-6'>
//       <div className='max-w-2xl text-center'>
//         <h1 className='text-[42px] lg:text-[56px] font-bold text-gray-900 mb-6 tracking-tight leading-tight'>
//           {t('title')}
//         </h1>
//         <p className='text-[18px] text-gray-500 font-medium leading-relaxed'>
//           {t('message')}
//         </p>
//       </div>
//     </div>
//   )
// }

export default function TravelClubPage() {
  notFound()
}
