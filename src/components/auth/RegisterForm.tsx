'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import {
  Box,
  Button,
  TextField,
  Typography,
  Link as MuiLink,
  IconButton,
  InputAdornment,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
} from '@mui/material'
import { Visibility, VisibilityOff, MarkEmailRead } from '@mui/icons-material'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useRouter, Link } from '@/i18n/routing'
import {
  useRegisterMutation,
  useResendVerificationMutation,
} from '@/store/api/authApi'
import logoImg from '@/assets/images/logo.png'

const registerSchema = z
  .object({
    first_name: z
      .string()
      .trim()
      .min(1, { message: 'First name is required' })
      .max(20, { message: 'First name must be at most 20 characters' })
      .regex(/^[A-Za-z]+$/, {
        message: 'First name must contain only alphabets',
      }),
    last_name: z
      .string()
      .trim()
      .min(1, { message: 'Last name is required' })
      .max(20, { message: 'Last name must be at most 20 characters' })
      .regex(/^[A-Za-z]+$/, {
        message: 'Last name must contain only alphabets',
      }),
    email: z.string().email({ message: 'Invalid email address' }),
    password: z
      .string()
      .min(8, { message: 'Password must be at least 8 characters' }),
    confirmPassword: z
      .string()
      .min(8, { message: 'Confirm password must be at least 8 characters' }),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

type RegisterFormValues = z.infer<typeof registerSchema>

export const RegisterForm = () => {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [registeredEmail, setRegisteredEmail] = useState('')
  const [resendCooldown, setResendCooldown] = useState(0)
  const [resendStatus, setResendStatus] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const [registerUser, { isLoading }] = useRegisterMutation()
  const [resendVerification, { isLoading: isResending }] =
    useResendVerificationMutation()

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown(prev => prev - 1)
      }, 1000)
    }
    return () => {
      if (timer) clearInterval(timer)
    }
  }, [resendCooldown])

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  })

  const onSubmit = async (data: RegisterFormValues) => {
    setErrorMsg(null)
    try {
      const { confirmPassword: _confirmPassword, ...payload } = data
      // Add defaults for locale and currency as they are required by API but not in the new clean form
      const result = await registerUser({
        ...payload,
        locale: 'EN',
        currency: 'EUR',
      }).unwrap()
      if (result.success) {
        setRegisteredEmail(data.email)
        setIsModalOpen(true)
      }
    } catch (err: unknown) {
      const error = err as { data?: { message?: string } }
      setErrorMsg(
        error.data?.message || 'Something went wrong. Please try again.'
      )
    }
  }

  const handleResendEmail = async () => {
    if (resendCooldown > 0 || !registeredEmail) return
    try {
      const result = await resendVerification({
        email: registeredEmail,
      }).unwrap()
      if (result.success) {
        setResendStatus({
          type: 'success',
          message: 'Verification email resent!',
        })
        setResendCooldown(60)
      }
    } catch (err: unknown) {
      const error = err as { data?: { message?: string } }
      setResendStatus({
        type: 'error',
        message: error.data?.message || 'Failed to resend.',
      })
    }
  }

  const handleModalClose = () => {
    setIsModalOpen(false)
    router.push('/login')
  }

  return (
    <Box sx={{ width: '100%', maxWidth: 400, mx: 'auto' }}>
      <Box sx={{ mb: 4, textAlign: 'left' }}>
        <Box sx={{ mb: 4 }}>
          <Image
            src={logoImg}
            alt='MojoSim'
            width={140}
            height={40}
            style={{ objectFit: 'contain' }}
          />
        </Box>
        <Typography
          variant='h4'
          fontWeight={700}
          sx={{ color: '#101828', mb: 1, fontSize: '1.875rem' }}
        >
          Create An Account
        </Typography>
        <Typography variant='body1' sx={{ color: '#667085' }}>
          Join MojoSim today and stay connected.
        </Typography>
      </Box>

      {errorMsg && (
        <Alert severity='error' sx={{ mb: 3, borderRadius: 2 }}>
          {errorMsg}
        </Alert>
      )}

      <Box component='form' onSubmit={handleSubmit(onSubmit)} noValidate>
        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
          <Box sx={{ flex: 1 }}>
            <Typography
              variant='body2'
              fontWeight={500}
              sx={{ mb: 0.75, color: '#344054' }}
            >
              First Name
            </Typography>
            <TextField
              fullWidth
              placeholder='John'
              {...registerField('first_name')}
              error={!!errors.first_name}
              helperText={errors.first_name?.message}
              disabled={isLoading}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  backgroundColor: '#FFFFFF',
                  '& fieldset': { borderColor: '#D0D5DD' },
                },
              }}
            />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography
              variant='body2'
              fontWeight={500}
              sx={{ mb: 0.75, color: '#344054' }}
            >
              Last Name
            </Typography>
            <TextField
              fullWidth
              placeholder='Doe'
              {...registerField('last_name')}
              error={!!errors.last_name}
              helperText={errors.last_name?.message}
              disabled={isLoading}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  backgroundColor: '#FFFFFF',
                  '& fieldset': { borderColor: '#D0D5DD' },
                },
              }}
            />
          </Box>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Typography
            variant='body2'
            fontWeight={500}
            sx={{ mb: 0.75, color: '#344054' }}
          >
            Email
          </Typography>
          <TextField
            fullWidth
            placeholder='johndoe@example.com'
            {...registerField('email')}
            error={!!errors.email}
            helperText={errors.email?.message}
            disabled={isLoading}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
                backgroundColor: '#FFFFFF',
                '& fieldset': { borderColor: '#D0D5DD' },
              },
            }}
          />
        </Box>

        <Box sx={{ mb: 2 }}>
          <Typography
            variant='body2'
            fontWeight={500}
            sx={{ mb: 0.75, color: '#344054' }}
          >
            Password
          </Typography>
          <TextField
            fullWidth
            type={showPassword ? 'text' : 'password'}
            placeholder='••••••••'
            {...registerField('password')}
            error={!!errors.password}
            helperText={errors.password?.message}
            disabled={isLoading}
            InputProps={{
              endAdornment: (
                <InputAdornment position='end'>
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge='end'
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
                backgroundColor: '#FFFFFF',
                '& fieldset': { borderColor: '#D0D5DD' },
              },
            }}
          />
        </Box>

        <Box sx={{ mb: 3 }}>
          <Typography
            variant='body2'
            fontWeight={500}
            sx={{ mb: 0.75, color: '#344054' }}
          >
            Confirm Password
          </Typography>
          <TextField
            fullWidth
            type={showConfirmPassword ? 'text' : 'password'}
            placeholder='••••••••'
            {...registerField('confirmPassword')}
            error={!!errors.confirmPassword}
            helperText={errors.confirmPassword?.message}
            disabled={isLoading}
            InputProps={{
              endAdornment: (
                <InputAdornment position='end'>
                  <IconButton
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    edge='end'
                  >
                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
                backgroundColor: '#FFFFFF',
                '& fieldset': { borderColor: '#D0D5DD' },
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
            py: 1.25,
            borderRadius: '8px',
            backgroundColor: '#00B093',
            fontSize: '1rem',
            fontWeight: 600,
            textTransform: 'none',
            mb: 3,
            boxShadow: 'none',
            '&:hover': { backgroundColor: '#008a74', boxShadow: 'none' },
          }}
        >
          {isLoading ? (
            <CircularProgress size={24} color='inherit' />
          ) : (
            'Get Started'
          )}
        </Button>

        <Box sx={{ textAlign: 'center' }}>
          <Typography variant='body2' sx={{ color: '#667085' }}>
            Already have an account?{' '}
            <MuiLink
              component={Link}
              href='/login'
              fontWeight={600}
              sx={{
                color: '#00B093',
                textDecoration: 'none',
                '&:hover': { color: '#008a74' },
              }}
            >
              Log In
            </MuiLink>
          </Typography>
        </Box>
      </Box>

      <Dialog
        open={isModalOpen}
        onClose={handleModalClose}
        maxWidth='xs'
        fullWidth
      >
        <DialogTitle sx={{ textAlign: 'center', pt: 4 }}>
          <MarkEmailRead sx={{ fontSize: 64, color: '#00B093', mb: 2 }} />
          <Typography variant='h5' fontWeight={700}>
            Verify Your Email
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ textAlign: 'center', pb: 3 }}>
          <Typography variant='body1' sx={{ mb: 2 }}>
            We've sent a verification link to <b>{registeredEmail}</b>
          </Typography>
          <Typography variant='body2' sx={{ color: '#667085' }}>
            Please check your inbox to complete your registration.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ flexDirection: 'column', gap: 1, px: 3, pb: 4 }}>
          <Button
            fullWidth
            variant='contained'
            onClick={handleModalClose}
            sx={{
              backgroundColor: '#00B093',
              py: 1.5,
              boxShadow: 'none',
              '&:hover': { boxShadow: 'none', backgroundColor: '#008a74' },
            }}
          >
            Back To Login
          </Button>
          <Button
            fullWidth
            variant='text'
            onClick={handleResendEmail}
            disabled={resendCooldown > 0 || isResending}
            sx={{ color: '#00B093', fontWeight: 600 }}
          >
            {resendCooldown > 0
              ? `Resend in ${resendCooldown}s`
              : 'Resend Verification Email'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={!!resendStatus}
        autoHideDuration={6000}
        onClose={() => setResendStatus(null)}
      >
        <Alert
          severity={resendStatus?.type || 'info'}
          sx={{ width: '100%', borderRadius: 2 }}
        >
          {resendStatus?.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}
