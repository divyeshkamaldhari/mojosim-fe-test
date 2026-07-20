'use client'

import { Box, Stack, Typography } from '@mui/material'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'

type CheckoutStepperProps = {
  activeStep: 'cart' | 'information' | 'payment'
}

const steps = [
  { id: 'cart', label: 'Cart' },
  { id: 'information', label: 'Information' },
  { id: 'payment', label: 'Payment' },
]

export default function CheckoutStepper({ activeStep }: CheckoutStepperProps) {
  const activeIndex = steps.findIndex(s => s.id === activeStep)

  return (
    <Box sx={{ mb: 2 }}>
      <Stack direction='row' alignItems='center' spacing={2}>
        {steps.map((step, index) => {
          const isCompleted = index < activeIndex
          const isActive = index === activeIndex

          return (
            <Stack
              key={step.id}
              direction='row'
              alignItems='center'
              spacing={1.5}
              sx={{ flex: index === steps.length - 1 ? 'none' : '1' }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  bgcolor: isActive || isCompleted ? '#00B093' : '#E2E8F0',
                  color: 'white',
                  transition: 'all 0.3s ease',
                }}
              >
                {isCompleted ? (
                  <CheckCircleRoundedIcon sx={{ fontSize: 20 }} />
                ) : (
                  <Typography variant='caption' fontWeight={700}>
                    {index + 1}
                  </Typography>
                )}
              </Box>

              <Typography
                variant='body2'
                fontWeight={isActive ? 700 : 500}
                sx={{
                  color: isActive ? '#101828' : '#64748B',
                  whiteSpace: 'nowrap',
                  display: { xs: isActive ? 'block' : 'none', sm: 'block' },
                }}
              >
                {step.label}
              </Typography>

              {index < steps.length - 1 && (
                <Box
                  sx={{
                    height: '2px',
                    flex: isActive ? { xs: 0, sm: 1 } : 1,
                    mx: { xs: 0.5, sm: 1 },
                    bgcolor: isCompleted ? '#00B093' : '#E2E8F0',
                    minWidth: { xs: 16, sm: 40 },
                  }}
                />
              )}
            </Stack>
          )
        })}
      </Stack>
    </Box>
  )
}
