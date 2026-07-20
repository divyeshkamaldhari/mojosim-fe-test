'use client'

import { CHECKOUT_COUNTRIES } from '@/constants/checkout-countries'
import { Link } from '@/i18n/routing'
import { zodResolver } from '@hookform/resolvers/zod'
import { SearchablePhoneInput } from '@/components/shared/SearchablePhoneInput'
import { parsePhoneValue } from '@/utils/parse-phone-value'
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  Link as MuiLink,
} from '@mui/material'
import { useEffect } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined'
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined'
import { useSelector } from 'react-redux'
import {
  selectIsAuthenticated,
  selectCurrentUser,
} from '@/store/slices/authSlice'

const NAME_PATTERN = /^(?=.*\p{L})[\p{L}\s'.-]+$/u
const POSTAL_CODE_PATTERN = /^[a-zA-Z0-9\s-]+$/

const checkoutDetailsSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  first_name: z
    .string()
    .min(1, 'First name is required')
    .max(100)
    .regex(
      NAME_PATTERN,
      'First name must contain only letters and name symbols'
    ),
  last_name: z
    .string()
    .min(1, 'Last name is required')
    .max(100)
    .regex(
      NAME_PATTERN,
      'Last name must contain only letters and name symbols'
    ),
  country: z.string().min(1, 'Country is required'),
  address_line1: z.string().min(1, 'Address is required').max(200),
  postal_code: z
    .string()
    .min(1, 'Postal code is required')
    .max(20)
    .regex(
      POSTAL_CODE_PATTERN,
      'Postal code must contain only letters, numbers, spaces, or hyphens'
    ),
  city: z
    .string()
    .min(1, 'City is required')
    .max(100)
    .regex(
      NAME_PATTERN,
      'City must contain only letters and common city symbols'
    ),
  state: z
    .string()
    .max(100)
    .refine(val => !val || NAME_PATTERN.test(val), {
      message: 'State / Region must contain only letters and common symbols',
    })
    .optional(),
  phone: z.string().max(25).optional(),
})

export type CheckoutDetailsFormValues = z.infer<typeof checkoutDetailsSchema>

type CheckoutDetailsFormProps = {
  defaultValues?: Partial<CheckoutDetailsFormValues>
  isSubmitting?: boolean
  onSubmit: (values: CheckoutDetailsFormValues) => void
  onEmailChange?: (email: string) => void
}

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '10px',
    bgcolor: '#FCFCFD',
    transition: 'all 0.2s',
    '& fieldset': { borderColor: '#E2E8F0' },
    '&:hover fieldset': { borderColor: '#00B093' },
    '&.Mui-focused fieldset': { borderWidth: '2px' },
  },
  '& .MuiInputLabel-root': { color: '#64748B' },
  '& .MuiInputLabel-root.Mui-focused': { color: '#00B093' },
}

export default function CheckoutDetailsForm({
  defaultValues,
  isSubmitting = false,
  onSubmit,
  onEmailChange,
}: CheckoutDetailsFormProps) {
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const currentUser = useSelector(selectCurrentUser)

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CheckoutDetailsFormValues>({
    resolver: zodResolver(checkoutDetailsSchema),
    defaultValues: {
      email: defaultValues?.email ?? '',
      first_name: defaultValues?.first_name ?? '',
      last_name: defaultValues?.last_name ?? '',
      country: defaultValues?.country ?? '',
      address_line1: defaultValues?.address_line1 ?? '',
      postal_code: defaultValues?.postal_code ?? '',
      city: defaultValues?.city ?? '',
      state: defaultValues?.state ?? '',
      phone: defaultValues?.phone ?? '',
    },
  })
  const watchedEmail = useWatch({ control, name: 'email' })

  useEffect(() => {
    if (isAuthenticated && currentUser?.email) {
      setValue('email', currentUser.email)
    }
  }, [isAuthenticated, currentUser, setValue])

  useEffect(() => {
    onEmailChange?.(watchedEmail?.trim() ?? '')
  }, [onEmailChange, watchedEmail])

  const handleFormSubmit = (values: CheckoutDetailsFormValues) => {
    const { country, number } = parsePhoneValue(values.phone)
    const cleanedPhone = number.trim()
      ? `${country.dialCode} ${number.trim()}`
      : ''
    onSubmit({
      ...values,
      phone: cleanedPhone,
    })
  }

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 4,
        border: '1px solid #E2E8F0',
        bgcolor: '#FFFFFF',
        boxShadow: '0px 4px 24px rgba(0, 0, 0, 0.02)',
      }}
    >
      <CardContent sx={{ p: { xs: 2.5, sm: 3, md: 5 } }}>
        <Stack
          spacing={{ xs: 3, md: 4 }}
          component='form'
          onSubmit={handleSubmit(handleFormSubmit)}
        >
          <Box>
            <Stack
              direction='row'
              spacing={1.5}
              alignItems='center'
              sx={{ mb: 3 }}
            >
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: 1,
                  bgcolor: 'rgba(0, 176, 147, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <EmailOutlinedIcon sx={{ fontSize: 18, color: '#00B093' }} />
              </Box>
              <Typography variant='h6' fontWeight={800} color='#101828'>
                Contact Information
              </Typography>
            </Stack>

            <TextField
              {...register('email')}
              label='Email Address'
              type='email'
              required
              fullWidth
              disabled={isAuthenticated}
              placeholder='your@email.com'
              error={Boolean(errors.email)}
              helperText={
                errors.email?.message ??
                'We will send your eSIM installation guide to this email.'
              }
              sx={fieldSx}
            />
          </Box>

          <Divider sx={{ borderColor: '#F2F4F7' }} />

          <Box>
            <Stack
              direction='row'
              spacing={1.5}
              alignItems='center'
              sx={{ mb: 3 }}
            >
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: 1,
                  bgcolor: 'rgba(0, 176, 147, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <HomeOutlinedIcon sx={{ fontSize: 18, color: '#00B093' }} />
              </Box>
              <Typography variant='h6' fontWeight={800} color='#101828'>
                Billing Address
              </Typography>
            </Stack>

            <Stack spacing={2.5}>
              <FormControl
                fullWidth
                required
                error={Boolean(errors.country)}
                sx={fieldSx}
              >
                <InputLabel id='checkout-country-label'>
                  Country / Region
                </InputLabel>
                <Controller
                  name='country'
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      labelId='checkout-country-label'
                      label='Country / Region'
                    >
                      {CHECKOUT_COUNTRIES.map(country => (
                        <MenuItem key={country.code} value={country.code}>
                          {country.name}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
                {errors.country ? (
                  <FormHelperText>{errors.country.message}</FormHelperText>
                ) : null}
              </FormControl>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  gap: { xs: 2, sm: 2.5 },
                }}
              >
                <TextField
                  {...register('first_name')}
                  label='First Name'
                  required
                  fullWidth
                  placeholder='John'
                  error={Boolean(errors.first_name)}
                  helperText={errors.first_name?.message}
                  sx={fieldSx}
                />
                <TextField
                  {...register('last_name')}
                  label='Last Name'
                  required
                  fullWidth
                  placeholder='Doe'
                  error={Boolean(errors.last_name)}
                  helperText={errors.last_name?.message}
                  sx={fieldSx}
                />
              </Box>

              <TextField
                {...register('address_line1')}
                label='Address Line 1'
                required
                fullWidth
                placeholder='Street address, P.O. box, etc.'
                error={Boolean(errors.address_line1)}
                helperText={errors.address_line1?.message}
                sx={fieldSx}
              />

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: '1fr 1fr',
                    md: '1fr 1.2fr 1fr',
                  },
                  gap: { xs: 2, sm: 2.5 },
                }}
              >
                <TextField
                  {...register('postal_code')}
                  label='Postal Code'
                  required
                  fullWidth
                  placeholder='12345'
                  error={Boolean(errors.postal_code)}
                  helperText={errors.postal_code?.message}
                  sx={fieldSx}
                />
                <TextField
                  {...register('city')}
                  label='City'
                  required
                  fullWidth
                  placeholder='New York'
                  error={Boolean(errors.city)}
                  helperText={errors.city?.message}
                  sx={fieldSx}
                />
                <Box
                  sx={{
                    gridColumn: { xs: 'span 1', sm: 'span 2', md: 'span 1' },
                  }}
                >
                  <TextField
                    {...register('state')}
                    label='State / Region'
                    fullWidth
                    placeholder='NY'
                    error={Boolean(errors.state)}
                    helperText={errors.state?.message}
                    sx={fieldSx}
                  />
                </Box>
              </Box>

              <Controller
                name='phone'
                control={control}
                render={({ field }) => (
                  <SearchablePhoneInput
                    value={field.value}
                    onChange={field.onChange}
                    error={Boolean(errors.phone)}
                    helperText={errors.phone?.message}
                    fieldSx={fieldSx}
                  />
                )}
              />
            </Stack>
          </Box>

          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              bgcolor: '#F8FAFC',
              border: '1px solid #F2F4F7',
            }}
          >
            <Typography
              variant='body2'
              color='#64748B'
              sx={{ lineHeight: 1.6 }}
            >
              By continuing, you agree to our{' '}
              <MuiLink
                component={Link}
                href='/terms-of-service'
                sx={{
                  color: '#00B093',
                  textDecoration: 'none',
                  fontWeight: 700,
                  '&:hover': { textDecoration: 'underline' },
                }}
              >
                Terms of Service
              </MuiLink>{' '}
              and{' '}
              <MuiLink
                component={Link}
                href='/privacy-policy'
                sx={{
                  color: '#00B093',
                  textDecoration: 'none',
                  fontWeight: 700,
                  '&:hover': { textDecoration: 'underline' },
                }}
              >
                Privacy Policy
              </MuiLink>
              .
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 1 }}>
            <Button
              type='submit'
              variant='contained'
              size='large'
              disabled={isSubmitting}
              sx={{
                minWidth: { xs: '100%', sm: 280 },
                py: 1.8,
                borderRadius: '12px',
                fontWeight: 800,
                textTransform: 'none',
                fontSize: 17,
                bgcolor: '#00B093',
                boxShadow: '0 4px 14px rgba(0, 176, 147, 0.25)',
                '&:hover': {
                  bgcolor: '#009681',
                  boxShadow: '0 6px 20px rgba(0, 176, 147, 0.35)',
                },
              }}
            >
              {isSubmitting ? (
                <CircularProgress color='inherit' size={24} />
              ) : (
                'Continue to Payment'
              )}
            </Button>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}
