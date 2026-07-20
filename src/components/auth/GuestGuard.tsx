'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSelector } from 'react-redux'
import {
  selectIsAuthenticated,
  selectIsAuthHydrated,
} from '@/store/slices/authSlice'
import { Box, CircularProgress } from '@mui/material'

export default function GuestGuard({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const isAuthHydrated = useSelector(selectIsAuthHydrated)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthHydrated) {
      return
    }

    if (isAuthenticated) {
      router.replace('/')
    } else {
      setLoading(false)
    }
  }, [isAuthenticated, isAuthHydrated, router])

  if (!isAuthHydrated || loading || isAuthenticated) {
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
