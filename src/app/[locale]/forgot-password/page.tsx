'use client'

import { useEffect } from 'react'
import { useRouter } from '@/i18n/routing'

export default function ForgotPasswordPage() {
  const router = useRouter()

  useEffect(() => {
    router.replace(
      '/login?message=' +
        encodeURIComponent(
          'Password login is no longer used. Sign in with a one-time code sent to your email.'
        )
    )
  }, [router])

  return null
}
