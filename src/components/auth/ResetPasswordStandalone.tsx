'use client'

import React, { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Link as MuiLink,
  IconButton,
  InputAdornment,
  Alert,
  CircularProgress,
} from '@mui/material'
import {
  Visibility,
  VisibilityOff,
  CheckCircleOutline,
} from '@mui/icons-material'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useRouter, Link } from '@/i18n/routing'
import { useResetPasswordMutation } from '@/store/api/authApi'

const resetPasswordSchema = z
  .object({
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

type ResetPasswordValues = z.infer<typeof resetPasswordSchema>

type ResetPasswordStandaloneProps = Readonly<{
  token?: string | null
}>

/**
 * Component for Resetting a User Password with a Token.
 */
export const ResetPasswordStandalone = ({
  token,
}: ResetPasswordStandaloneProps) => {
  const searchParams = useSearchParams()
  const resolvedToken =
    typeof token === 'string' ? token : searchParams.get('token')
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(false)

  const [resetPassword, { isLoading }] = useResetPasswordMutation()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  })

  const onSubmit = async (data: ResetPasswordValues) => {
    if (!resolvedToken) {
      setErrorMsg('Invalid or missing reset token.')
      return
    }

    setErrorMsg(null)
    try {
      const result = await resetPassword({
        token: resolvedToken,
        password: data.password,
      }).unwrap()

      if (result.success) {
        setIsSuccess(true)
        setTimeout(() => {
          router.push('/login')
        }, 5000)
      } else {
        setErrorMsg(
          'Failed to reset password. Please try again or request a new reset link.'
        )
      }
    } catch (err: unknown) {
      const apiError = err as { data?: { message?: string } }
      setErrorMsg(
        apiError?.data?.message ||
          'Something went wrong. The link may be expired.'
      )
    }
  }

  if (isSuccess) {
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
        <CheckCircleOutline sx={{ fontSize: 64, color: '#4caf50', mb: 2 }} />
        <Typography
          variant='h4'
          gutterBottom
          fontWeight='bold'
          sx={{ color: '#FF004D' }}
        >
          Success!
        </Typography>
        <Typography variant='body1' sx={{ mb: 3 }}>
          Your password has been successfully reset. You will be redirected to
          the login page shortly.
        </Typography>
        <Button
          component={Link}
          href='/login'
          variant='contained'
          fullWidth
          sx={{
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
          Go to Login Now
        </Button>
      </Paper>
    )
  }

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
        variant='h4'
        align='center'
        gutterBottom
        fontWeight='bold'
        sx={{ color: '#FF004D' }}
      >
        Reset Password
      </Typography>
      <Typography
        variant='body2'
        align='center'
        sx={{ mb: 3, color: 'text.secondary' }}
      >
        Please enter your new password below.
      </Typography>

      {errorMsg && (
        <Alert severity='error' sx={{ mb: 2 }}>
          {errorMsg}
        </Alert>
      )}

      {!resolvedToken && (
        <Alert severity='warning' sx={{ mb: 2 }}>
          No reset token found. Please check your email link or request a new
          one.
        </Alert>
      )}

      <Box
        component='form'
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        sx={{ mt: 1 }}
      >
        <TextField
          fullWidth
          label='New Password'
          type={showPassword ? 'text' : 'password'}
          sx={{ mb: 2 }}
          {...register('password')}
          error={!!errors.password}
          helperText={errors.password?.message}
          disabled={isLoading || !resolvedToken}
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position='end'>
                  <IconButton
                    aria-label='toggle password visibility'
                    onClick={() => setShowPassword(!showPassword)}
                    edge='end'
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />

        <TextField
          fullWidth
          label='Confirm New Password'
          type={showConfirmPassword ? 'text' : 'password'}
          sx={{ mb: 3 }}
          {...register('confirmPassword')}
          error={!!errors.confirmPassword}
          helperText={errors.confirmPassword?.message}
          disabled={isLoading || !resolvedToken}
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position='end'>
                  <IconButton
                    aria-label='toggle password visibility'
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    edge='end'
                  >
                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />

        <Button
          type='submit'
          fullWidth
          variant='contained'
          size='large'
          disabled={isLoading || !resolvedToken}
          sx={{
            py: 1.5,
            fontWeight: 'bold',
            borderRadius: '8px',
            textTransform: 'none',
            fontSize: '1rem',
            backgroundColor: 'rgba(255, 0, 77, 0.1)',
            color: '#FF004D',
            '&:hover': {
              backgroundColor: '#FF004D',
              color: '#FFF',
            },
          }}
        >
          {isLoading ? (
            <CircularProgress size={24} color='inherit' />
          ) : (
            'Update Password'
          )}
        </Button>

        <Box sx={{ mt: 3, textAlign: 'center' }}>
          <MuiLink
            component={Link}
            href='/login'
            sx={{
              color: 'text.secondary',
              textDecoration: 'none',
              fontSize: '0.875rem',
              '&:hover': {
                color: '#FF004D',
                textDecoration: 'underline',
              },
            }}
          >
            Back to Login
          </MuiLink>
        </Box>
      </Box>
    </Paper>
  )
}
