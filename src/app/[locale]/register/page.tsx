'use client'

import { useEffect } from 'react'
import { useRouter } from '@/i18n/routing'

export default function RegisterPage() {
  const router = useRouter()

  useEffect(() => {
    router.replace(
      '/login?message=' +
        encodeURIComponent(
          'No account needed to buy an eSIM. Sign in with a one-time code to access your purchases.'
        )
    )
  }, [router])

  return null
}
