'use client'

import React, { useEffect, useState, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  Box,
  Typography,
  Paper,
  CircularProgress,
  Alert,
  Button,
  Link as MuiLink,
} from '@mui/material'
import { CheckCircleOutline, ErrorOutline } from '@mui/icons-material'
import { useVerifyEmailMutation } from '@/store/api/authApi'
import NextLink from 'next/link'

export const VerifyEmailStandalone = () => {
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const [verifyEmail] = useVerifyEmailMutation()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    'loading'
  )
  const [message, setMessage] = useState<string>('Verifying your email...')
  const hasCalled = useRef(false)

  useEffect(() => {
    const doVerify = async () => {
      if (!token) {
        setStatus('error')
        setMessage('Invalid or missing verification token.')
        return
      }

      if (hasCalled.current) return
      hasCalled.current = true

      try {
        const result = await verifyEmail({ token }).unwrap()
        if (result.success) {
          setStatus('success')
          setMessage(result.data?.message || 'Email verified successfully!')
        } else {
          setStatus('error')
          setMessage(
            'Verification failed. The token may be invalid or expired.'
          )
        }
      } catch (err: unknown) {
        setStatus('error')
        setMessage(
          (err as { data?: { message?: string } })?.data?.message ||
            'Something went wrong. Please try again or contact support.'
        )
      }
    }

    doVerify()
  }, [token, verifyEmail])

  return (
    <Paper
      elevation={3}
      sx={{
        p: 4,
        width: '100%',
        maxWidth: 500,
        mx: 'auto',
        borderRadius: 2,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(10px)',
        textAlign: 'center',
      }}
    >
      <Typography
        variant='h4'
        gutterBottom
        fontWeight='bold'
        sx={{ color: '#FF004D' }}
      >
        Email Verification
      </Typography>

      <Box
        sx={{
          my: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
        }}
      >
        {status === 'loading' && (
          <>
            <CircularProgress sx={{ color: '#FF004D' }} />
            <Typography variant='body1'>{message}</Typography>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircleOutline sx={{ fontSize: 60, color: '#4caf50' }} />
            <Alert severity='success' sx={{ width: '100%' }}>
              {message}
            </Alert>
            <Typography variant='body1' sx={{ mt: 2 }}>
              Your account is now ready! You can now log in to the MojoSim
              dashboard.
            </Typography>
            <Button
              component={NextLink}
              href='/login'
              variant='contained'
              fullWidth
              sx={{
                mt: 3,
                py: 1.5,
                fontWeight: 'bold',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 0, 77, 0.1)',
                color: '#FF004D',
                textTransform: 'none',
                '&:hover': {
                  backgroundColor: '#FF004D',
                  color: '#FFF',
                },
              }}
            >
              Sign In to Your Account
            </Button>
          </>
        )}

        {status === 'error' && (
          <>
            <ErrorOutline sx={{ fontSize: 60, color: '#f44336' }} />
            <Alert severity='error' sx={{ width: '100%' }}>
              {message}
            </Alert>
            <Typography variant='body1' sx={{ mt: 2 }}>
              If you believe this is an error, please try resending the
              verification email from the login page or contact support.
            </Typography>
            <MuiLink
              component={NextLink}
              href='/login'
              sx={{
                mt: 2,
                color: '#FF004D',
                fontWeight: 'bold',
                textDecoration: 'none',
                '&:hover': { textDecoration: 'underline' },
              }}
            >
              Back to Login
            </MuiLink>
          </>
        )}
      </Box>
    </Paper>
  )
}
