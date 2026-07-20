'use client'

import logoImg from '@/assets/images/logo.png'
import { Link } from '@/i18n/routing'
import { Box } from '@mui/material'
import Image from 'next/image'

export default function CheckoutLogo() {
  return (
    <Box sx={{ mb: { xs: 1.5, md: 2 } }}>
      <Link href='/' style={{ display: 'inline-flex' }}>
        <Image
          src={logoImg}
          alt='mojoSim'
          width={160}
          height={40}
          priority
          style={{ height: 'auto', width: 'clamp(120px, 22vw, 160px)' }}
        />
      </Link>
    </Box>
  )
}
