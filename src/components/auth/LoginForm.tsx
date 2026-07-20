'use client'

import React, { useState } from 'react'
import {
  Box,
  Button,
  TextField,
  Typography,
  Link as MuiLink,
  Alert,
  CircularProgress,
  Stack,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
} from '@mui/material'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useRouter, Link } from '@/i18n/routing'
import { useSearchParams } from 'next/navigation'
import {
  useRequestOtpMutation,
  useVerifyOtpMutation,
} from '@/store/api/authApi'
import { setCredentials } from '@/store/slices/authSlice'
import { useDispatch } from 'react-redux'
import LockRoundedIcon from '@mui/icons-material/LockRounded'
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded'

const emailSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
})

const verifySchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  code: z
    .string()
    .min(6, { message: 'Enter the 6-digit code' })
    .max(6, { message: 'Enter the 6-digit code' })
    .regex(/^\d{6}$/, { message: 'Enter the 6-digit code' }),
})

type EmailValues = z.infer<typeof emailSchema>
type VerifyValues = z.infer<typeof verifySchema>

type Step = 'email' | 'code'

export const LoginForm = () => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const dispatch = useDispatch()
  const redirectPath = searchParams.get('redirect') || '/dashboard'

  const [step, setStep] = useState<Step>('email')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [infoMsg, setInfoMsg] = useState<string | null>(null)
  const [submittedEmail, setSubmittedEmail] = useState('')
  const [showNotFoundDialog, setShowNotFoundDialog] = useState(false)

  const [requestOtp, { isLoading: isRequesting }] = useRequestOtpMutation()
  const [verifyOtp, { isLoading: isVerifying }] = useVerifyOtpMutation()

  const emailForm = useForm<EmailValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: '' },
  })

  const verifyForm = useForm<VerifyValues>({
    resolver: zodResolver(verifySchema),
    defaultValues: { email: '', code: '' },
  })

  const onRequestOtp = async (data: EmailValues) => {
    setErrorMsg(null)
    setInfoMsg(null)
    try {
      const email = data.email.trim().toLowerCase()
      await requestOtp({ email }).unwrap()
      setSubmittedEmail(email)
      verifyForm.setValue('email', email)
      setStep('code')
      setInfoMsg('We sent a 6-digit code to your email.')
    } catch (err: unknown) {
      const error = err as { status?: number; data?: { message?: string } }

      // Handle "User Not Found" (404) by showing the conversion dialog
      if (error.status === 404) {
        setShowNotFoundDialog(true)
        return
      }

      setErrorMsg(
        error.data?.message || 'Unable to send code. Please try again.'
      )
    }
  }

  const onVerifyOtp = async (data: VerifyValues) => {
    setErrorMsg(null)
    try {
      const result = await verifyOtp({
        email: data.email.trim().toLowerCase(),
        code: data.code.trim(),
      }).unwrap()

      if (result.success) {
        dispatch(
          setCredentials({
            user: result.data.user,
            access_token: result.data.access_token,
          })
        )
        router.push(redirectPath)
      }
    } catch (err: unknown) {
      const error = err as { data?: { message?: string } }
      setErrorMsg(error.data?.message || 'Incorrect or expired code.')
    }
  }

  const isLoading = isRequesting || isVerifying

  return (
    <Box>
      <Box sx={{ mb: 6 }}>
        <Typography
          variant='h4'
          fontWeight={900}
          sx={{
            color: '#101828',
            mb: 1.5,
            fontSize: '2.5rem',
            letterSpacing: '-0.02em',
          }}
        >
          Log In
        </Typography>
        <Typography
          variant='body1'
          sx={{ color: '#64748B', fontSize: '1.125rem', lineHeight: 1.5 }}
        >
          {step === 'email'
            ? 'Welcome back! Please enter your details.'
            : `A secure code has been sent to ${submittedEmail}.`}
        </Typography>
      </Box>

      {errorMsg && (
        <Alert severity='error' sx={{ mb: 4, borderRadius: '12px' }}>
          {errorMsg}
        </Alert>
      )}
      {infoMsg && (
        <Alert severity='info' sx={{ mb: 4, borderRadius: '12px' }}>
          {infoMsg}
        </Alert>
      )}

      {step === 'email' ? (
        <Box
          component='form'
          onSubmit={emailForm.handleSubmit(onRequestOtp)}
          noValidate
        >
          <Box sx={{ mb: 2 }}>
            <Typography
              variant='subtitle2'
              fontWeight={700}
              sx={{ mb: 1, color: '#344054' }}
            >
              Email Address
            </Typography>
            <TextField
              fullWidth
              placeholder='Enter your email'
              {...emailForm.register('email')}
              error={!!emailForm.formState.errors.email}
              helperText={emailForm.formState.errors.email?.message}
              disabled={isLoading}
              sx={{
                '& .MuiOutlinedInput-root': {
                  height: '54px',
                  borderRadius: '12px',
                  backgroundColor: '#FFFFFF',
                  transition: 'all 0.2s',
                  '& fieldset': { borderColor: '#E2E8F0' },
                  '&:hover fieldset': { borderColor: '#00B093' },
                  '&.Mui-focused fieldset': {
                    borderColor: '#00B093',
                    borderWidth: '2px',
                  },
                },
              }}
            />
          </Box>

          <Button
            type='submit'
            fullWidth
            variant='contained'
            disabled={isLoading}
            sx={{
              height: '54px',
              borderRadius: '12px',
              backgroundColor: '#00B093',
              fontSize: '1rem',
              fontWeight: 800,
              textTransform: 'none',
              mb: 4,
              boxShadow: '0 4px 12px rgba(0, 176, 147, 0.15)',
              '&:hover': {
                backgroundColor: '#008a74',
                boxShadow: '0 6px 20px rgba(0, 176, 147, 0.25)',
              },
            }}
          >
            {isRequesting ? (
              <CircularProgress size={24} color='inherit' />
            ) : (
              'Get Secure Code'
            )}
          </Button>
        </Box>
      ) : (
        <Box
          component='form'
          onSubmit={verifyForm.handleSubmit(onVerifyOtp)}
          noValidate
        >
          <Box sx={{ mb: 4 }}>
            <Typography
              variant='subtitle2'
              fontWeight={700}
              sx={{ mb: 1, color: '#344054' }}
            >
              6-Digit Secure Code
            </Typography>
            <TextField
              fullWidth
              placeholder='000 000'
              autoFocus
              {...verifyForm.register('code')}
              error={!!verifyForm.formState.errors.code}
              helperText={verifyForm.formState.errors.code?.message}
              disabled={isLoading}
              sx={{
                '& .MuiOutlinedInput-root': {
                  height: '54px',
                  borderRadius: '12px',
                  backgroundColor: '#FFFFFF',
                  textAlign: 'center',
                  letterSpacing: '0.5em',
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  '& fieldset': { borderColor: '#E2E8F0' },
                  '&:hover fieldset': { borderColor: '#00B093' },
                  '&.Mui-focused fieldset': {
                    borderColor: '#00B093',
                    borderWidth: '2px',
                  },
                },
                '& input': { textAlign: 'center' },
              }}
            />
          </Box>

          <Button
            type='submit'
            fullWidth
            variant='contained'
            disabled={isLoading}
            sx={{
              height: '54px',
              borderRadius: '12px',
              backgroundColor: '#00B093',
              fontSize: '1rem',
              fontWeight: 800,
              textTransform: 'none',
              mb: 2,
              boxShadow: '0 4px 12px rgba(0, 176, 147, 0.15)',
              '&:hover': {
                backgroundColor: '#008a74',
                boxShadow: '0 6px 20px rgba(0, 176, 147, 0.25)',
              },
            }}
          >
            {isVerifying ? (
              <CircularProgress size={24} color='inherit' />
            ) : (
              'Verify and Sign In'
            )}
          </Button>

          <Button
            fullWidth
            variant='text'
            onClick={() => setStep('email')}
            sx={{
              color: '#64748B',
              textTransform: 'none',
              fontWeight: 700,
              '&:hover': { backgroundColor: 'transparent', color: '#101828' },
            }}
          >
            Use a Different Email
          </Button>
        </Box>
      )}

      {/* Trust & Navigation Footer */}
      <Box sx={{ mt: 2, pt: 4, borderTop: '1px solid #F2F4F7' }}>
        <Stack direction='row' alignItems='center' spacing={1} sx={{ mb: 3 }}>
          <LockRoundedIcon sx={{ fontSize: 16, color: '#94A3B8' }} />
          <Typography
            variant='caption'
            fontWeight={600}
            color='#94A3B8'
            sx={{ letterSpacing: '0.02em' }}
          >
            Secured by AES-256 Encryption
          </Typography>
        </Stack>

        <MuiLink
          component={Link}
          href='/'
          sx={{
            color: '#64748B',
            textDecoration: 'none',
            fontSize: '0.875rem',
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            '&:hover': { color: '#00B093' },
          }}
        >
          ← Back to MojoSim Home
        </MuiLink>
      </Box>

      {/* User Not Found Dialog */}
      <Dialog
        open={showNotFoundDialog}
        onClose={() => setShowNotFoundDialog(false)}
        PaperProps={{
          sx: {
            borderRadius: 4,
            p: 1,
            maxWidth: 440,
          },
        }}
      >
        <DialogTitle sx={{ textAlign: 'center', pt: 4 }}>
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              bgcolor: 'rgba(255, 6, 60, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2,
            }}
          >
            <ErrorOutlineRoundedIcon sx={{ color: '#FF063C', fontSize: 32 }} />
          </Box>
          <Typography variant='h5' fontWeight={900}>
            Account Not Found
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ textAlign: 'center', pb: 3 }}>
          <Typography color='text.secondary' sx={{ fontSize: '1.05rem' }}>
            It looks like you don&apos;t have an account with us yet. Join
            thousands of travelers and buy your first eSIM today!
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 4, flexDirection: 'column', gap: 1.5 }}>
          <Button
            fullWidth
            variant='contained'
            component={Link}
            href='/destinations'
            sx={{
              height: 48,
              borderRadius: 2,
              fontWeight: 800,
              textTransform: 'none',
              bgcolor: '#00B093',
              '&:hover': { bgcolor: '#008a74' },
            }}
          >
            Browse Plans & Buy eSIM
          </Button>
          <Button
            fullWidth
            variant='text'
            onClick={() => setShowNotFoundDialog(false)}
            sx={{
              color: '#64748B',
              textTransform: 'none',
              fontWeight: 700,
              '&:hover': { backgroundColor: 'transparent', color: '#101828' },
            }}
          >
            Try Another Email
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
