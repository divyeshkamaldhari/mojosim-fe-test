'use client'

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Alert, Box, CircularProgress, Paper, Typography } from '@mui/material'

import { API_CONFIG } from '@/config/api.config'
import { ResetPasswordStandalone } from '@/components/auth/ResetPasswordStandalone'

type VerifyPayload = Readonly<{
  success?: boolean
  data?: { valid?: boolean }
}>

type VerifyState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'valid' }
  | { status: 'invalid' }
  | { status: 'error' }

export function ResetPasswordVerifyGate() {
  const searchParams = useSearchParams()
  const token = useMemo(
    () => searchParams.get('token')?.trim() ?? '',
    [searchParams]
  )
  const [state, setState] = useState<VerifyState>({ status: 'idle' })

  useEffect(() => {
    if (!token) {
      setState({ status: 'invalid' })
      return
    }

    const controller = new AbortController()
    setState({ status: 'loading' })
    ;(async () => {
      try {
        const res = await fetch(
          `${API_CONFIG.BASE_URL}/auth/reset-password/verify`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              accept: 'application/json',
            },
            body: JSON.stringify({ token }),
            signal: controller.signal,
          }
        )
        if (!res.ok) {
          setState({ status: 'error' })
          return
        }
        const payload = (await res.json()) as VerifyPayload
        const valid = Boolean(payload.success && payload.data?.valid)
        setState(valid ? { status: 'valid' } : { status: 'invalid' })
      } catch {
        if (controller.signal.aborted) return
        setState({ status: 'error' })
      }
    })()

    return () => controller.abort()
  }, [token])

  if (state.status === 'loading' || state.status === 'idle') {
    return (
      <Paper
        elevation={3}
        sx={{
          p: 4,
          width: '100%',
          maxWidth: 450,
          mx: 'auto',
          borderRadius: 2,
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)',
          textAlign: 'center',
        }}
      >
        <CircularProgress size={26} />
        <Typography sx={{ mt: 2 }} color='text.secondary'>
          Verifying reset link…
        </Typography>
      </Paper>
    )
  }

  if (state.status === 'invalid') {
    return (
      <Paper
        elevation={3}
        sx={{
          p: 4,
          width: '100%',
          maxWidth: 450,
          mx: 'auto',
          borderRadius: 2,
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <Typography
          variant='h5'
          align='center'
          gutterBottom
          fontWeight='bold'
          sx={{ color: '#FF004D' }}
        >
          Link expired or invalid
        </Typography>
        <Alert severity='error' sx={{ mt: 2 }}>
          This reset link is invalid or has expired. Please request a new
          password reset email.
        </Alert>
      </Paper>
    )
  }

  if (state.status === 'error') {
    return (
      <Paper
        elevation={3}
        sx={{
          p: 4,
          width: '100%',
          maxWidth: 450,
          mx: 'auto',
          borderRadius: 2,
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <Typography
          variant='h5'
          align='center'
          gutterBottom
          fontWeight='bold'
          sx={{ color: '#FF004D' }}
        >
          Unable to verify link
        </Typography>
        <Alert severity='warning' sx={{ mt: 2 }}>
          We couldn’t verify this reset link right now. Please try again or
          request a new reset link.
        </Alert>
      </Paper>
    )
  }

  return (
    <Box>
      <ResetPasswordStandalone token={token} />
    </Box>
  )
}
