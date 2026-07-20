import { ResetPasswordVerifyGate } from '@/components/auth/ResetPasswordVerifyGate'
import GuestGuard from '@/components/auth/GuestGuard'
import { Box, Container } from '@mui/material'

export default function ResetPasswordPage() {
  return (
    <GuestGuard>
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          py: 8,
          background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
        }}
      >
        <Container maxWidth='sm'>
          <ResetPasswordVerifyGate />
        </Container>
      </Box>
    </GuestGuard>
  )
}
