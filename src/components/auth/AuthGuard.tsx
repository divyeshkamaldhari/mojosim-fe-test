'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from '@/i18n/routing'
import { useSelector } from 'react-redux'
import {
  selectIsAuthenticated,
  selectIsAuthHydrated,
} from '@/store/slices/authSlice'
import { Box, CircularProgress } from '@mui/material'

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const isAuthHydrated = useSelector(selectIsAuthHydrated)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthHydrated) {
      return
    }

    if (!isAuthenticated) {
      const redirectPath = encodeURIComponent(pathname || '/dashboard')
      router.replace(`/login?redirect=${redirectPath}`)
    } else {
      setLoading(false)
    }
  }, [isAuthenticated, isAuthHydrated, router, pathname])

  if (!isAuthHydrated || loading || !isAuthenticated) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          width: '100%',
        }}
      >
        <CircularProgress color='primary' />
      </Box>
    )
  }

  return <>{children}</>
}
