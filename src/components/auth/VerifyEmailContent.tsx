'use client'

import React, { useEffect, useState, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import Image from 'next/image'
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
import { Link } from '@/i18n/routing'
import logoImg from '@/assets/images/logo.png'

export const VerifyEmailContent = () => {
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
      elevation={0}
      sx={{
        p: { xs: 3, sm: 5 },
        width: '100%',
        maxWidth: 500,
        mx: 'auto',
        borderRadius: 4,
        backgroundColor: '#FFFFFF',
        boxShadow: '0px 20px 40px rgba(0, 0, 0, 0.08)',
        border: '1px solid #F1F5F9',
        textAlign: 'center',
      }}
    >
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'center' }}>
        <Image
          src={logoImg}
          alt='MojoSim Logo'
          width={180}
          height={50}
          style={{ objectFit: 'contain' }}
        />
      </Box>

      <Typography
        variant='h4'
        gutterBottom
        fontWeight={800}
        sx={{
          color: '#111827',
          fontSize: { xs: '1.5rem', sm: '1.875rem' },
          mb: 1,
        }}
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
            <CircularProgress color='primary' />
            <Typography variant='body1' sx={{ mt: 2, color: '#6B7280' }}>
              {message}
            </Typography>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircleOutline
              sx={{ fontSize: 80, color: '#00B093', mb: 1 }}
            />
            <Alert
              severity='success'
              sx={{ width: '100%', borderRadius: 2, mb: 2 }}
            >
              {message}
            </Alert>
            <Typography variant='body1' sx={{ mb: 4, color: '#6B7280' }}>
              Your account is now ready! You can now log in to the MojoSim
              dashboard and manage your eSIMs.
            </Typography>
            <Button
              component={Link}
              href='/login'
              variant='contained'
              fullWidth
              color='primary'
              sx={{
                py: 1.8,
                fontWeight: 700,
                borderRadius: '12px',
                textTransform: 'none',
                fontSize: '1rem',
                boxShadow: '0 4px 12px rgba(0, 176, 147, 0.25)',
                '&:hover': {
                  boxShadow: '0 6px 16px rgba(0, 176, 147, 0.35)',
                },
              }}
            >
              Sign In To Your Account
            </Button>
          </>
        )}

        {status === 'error' && (
          <>
            <ErrorOutline sx={{ fontSize: 80, color: '#EF4444', mb: 1 }} />
            <Alert
              severity='error'
              sx={{ width: '100%', borderRadius: 2, mb: 2 }}
            >
              {message}
            </Alert>
            <Typography variant='body1' sx={{ mb: 3, color: '#6B7280' }}>
              If you believe this is an error, please try resending the
              verification email from the login page or contact our support
              team.
            </Typography>
            <MuiLink
              component={Link}
              href='/login'
              sx={{
                mt: 2,
                color: '#6B7280',
                fontWeight: 600,
                textDecoration: 'none',
                '&:hover': {
                  color: 'primary.main',
                  textDecoration: 'underline',
                },
              }}
            >
              Back To Login
            </MuiLink>
          </>
        )}
      </Box>
    </Paper>
  )
}
