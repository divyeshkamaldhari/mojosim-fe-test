'use client'

import { Link } from '@/i18n/routing'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined'
import { Box, Button, Stack, Typography } from '@mui/material'

export default function EmptyCartView() {
  return (
    <Box
      sx={{
        p: { xs: 4, md: 5 },
        maxWidth: 480,
        width: '100%',
        borderRadius: 4,
        border: '1px solid rgba(15, 23, 42, 0.08)',
        backgroundColor: '#FFFFFF',
        boxShadow: '0px 12px 32px rgba(15, 23, 42, 0.04)',
      }}
    >
      <Stack spacing={2.5} alignItems='center' textAlign='center'>
        <Box
          sx={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(255, 6, 60, 0.10)',
            color: '#FF063C',
          }}
        >
          <ShoppingBagOutlinedIcon sx={{ fontSize: 32 }} />
        </Box>
        <Stack spacing={0.75} alignItems='center'>
          <Typography variant='h6' fontWeight={700} sx={{ fontSize: 18 }}>
            Your cart is empty
          </Typography>
          <Typography
            variant='body2'
            color='text.secondary'
            sx={{ maxWidth: 360 }}
          >
            Browse our plans and find the perfect eSIM for your next trip.
          </Typography>
        </Stack>
        <Button
          component={Link}
          href='/destinations'
          variant='contained'
          endIcon={<ArrowForwardRoundedIcon />}
          sx={{
            borderRadius: 3,
            px: 4,
            py: 1.5,
            textTransform: 'none',
            fontWeight: 800,
            fontSize: 16,
            bgcolor: '#00B093',
            boxShadow: '0 4px 14px rgba(0, 176, 147, 0.25)',
            '&:hover': {
              bgcolor: '#009681',
              boxShadow: '0 6px 20px rgba(0, 176, 147, 0.35)',
            },
          }}
        >
          Browse plans
        </Button>
      </Stack>
    </Box>
  )
}
