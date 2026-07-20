'use client'

import CheckoutLogo from '@/components/checkout/CheckoutLogo'
import { Box, Container, Stack } from '@mui/material'
import type { ReactNode } from 'react'

type CheckoutPageShellProps = Readonly<{
  main: ReactNode
  aside: ReactNode
}>

export default function CheckoutPageShell({
  main,
  aside,
}: CheckoutPageShellProps) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        pt: { xs: 3, md: 4 },
        pb: { xs: 6, md: 10 },
        bgcolor: '#F8FAFC',
      }}
    >
      <Container maxWidth='lg'>
        <CheckoutLogo />
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: '1fr 340px',
              lg: '1fr 380px',
            },
            gap: { xs: 4, md: 5, lg: 6 },
            alignItems: 'start',
          }}
        >
          <Stack spacing={{ xs: 3, md: 4 }}>{main}</Stack>
          <Box
            sx={{
              position: { md: 'sticky' },
              top: { md: 24 },
            }}
          >
            {aside}
          </Box>
        </Box>
      </Container>
    </Box>
  )
}
