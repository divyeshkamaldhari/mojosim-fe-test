'use client'

import React, { useState } from 'react'
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Link as MuiLink,
  Alert,
  CircularProgress,
} from '@mui/material'
import { MarkEmailRead, EmailOutlined } from '@mui/icons-material'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useForgotPasswordMutation } from '@/store/api/authApi'
import { Link } from '@/i18n/routing'

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, { message: 'Email is required' })
    .email({ message: 'Invalid email address' }),
})

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>

/**
 * Component for Requesting a Password Reset link.
 */
export const ForgotPasswordStandalone = () => {
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(false)
  const [submittedEmail, setSubmittedEmail] = useState('')

  const [forgotPassword, { isLoading }] = useForgotPasswordMutation()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  })

  const onSubmit = async (data: ForgotPasswordValues) => {
    setErrorMsg(null)
    try {
      const result = await forgotPassword(data).unwrap()
      if (result.success) {
        setSubmittedEmail(data.email)
        setIsSuccess(true)
      } else {
        setErrorMsg('Failed to send reset link. Please try again.')
      }
    } catch (err: unknown) {
      const apiError = err as { data?: { message?: string } }
      setErrorMsg(
        apiError?.data?.message || 'Something went wrong. Please try again.'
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
        <MarkEmailRead sx={{ fontSize: 64, color: '#FF004D', mb: 2 }} />
        <Typography
          variant='h4'
          gutterBottom
          fontWeight='bold'
          sx={{ color: '#FF004D' }}
        >
          Check Your Email
        </Typography>
        <Typography variant='body1' sx={{ mb: 3, color: 'text.secondary' }}>
          We've sent a password reset link to:
          <br />
          <strong>{submittedEmail}</strong>
        </Typography>
        <Typography variant='body2' sx={{ mb: 4, color: 'text.secondary' }}>
          Please check your inbox and follow the instructions to reset your
          password.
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
          Back to Login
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
        Forgot Password?
      </Typography>
      <Typography
        variant='body2'
        align='center'
        sx={{ mb: 3, color: 'text.secondary' }}
      >
        No worries! Enter your email and we'll send you a link to reset your
        password.
      </Typography>

      {errorMsg && (
        <Alert severity='error' sx={{ mb: 2 }}>
          {errorMsg}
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
          label='Email Address'
          autoComplete='email'
          sx={{ mb: 3 }}
          {...register('email')}
          error={!!errors.email}
          helperText={errors.email?.message}
          disabled={isLoading}
          slotProps={{
            input: {
              startAdornment: (
                <EmailOutlined sx={{ color: 'action.active', mr: 1 }} />
              ),
            },
          }}
        />

        <Button
          type='submit'
          fullWidth
          variant='contained'
          size='large'
          disabled={isLoading}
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
            'Send Reset Link'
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
              fontWeight: 'bold',
              '&:hover': {
                color: '#FF004D',
                textDecoration: 'underline',
              },
            }}
          >
            Remembered your password? Sign In
          </MuiLink>
        </Box>
      </Box>
    </Paper>
  )
}
