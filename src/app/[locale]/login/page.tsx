'use client'

import { LoginForm } from '@/components/auth/LoginForm'
import GuestGuard from '@/components/auth/GuestGuard'
import { Box, Typography } from '@mui/material'
import Image from 'next/image'
import { Link } from '@/i18n/routing'
import loginBg from '@/assets/images/mountain-banner.png'
import logoImg from '@/assets/images/logo.png'

export default function LoginPage() {
  return (
    <GuestGuard>
      <Box
        sx={{
          minHeight: '100vh',
          width: '100%',
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          backgroundColor: '#FFFFFF',
          overflowX: 'hidden',
        }}
      >
        {/* Left Side: Immersive Hero Section (55%) */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            position: 'relative',
            height: { xs: '280px', md: '100vh' },
            width: { xs: '100%', md: '55%' },
            backgroundColor: '#0F172A', // Dark base for the image depth
          }}
        >
          {/* Mountain Image - High Visibility as requested */}
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              zIndex: 0,
              '& img': {
                objectFit: 'cover',
                opacity: 0.8, // High opacity to show the mountains clearly
              },
            }}
          >
            <Image src={loginBg} alt='Travel Destination' fill priority />
          </Box>

          {/* Vignette Overlay for Typography & Logo Visibility */}
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              zIndex: 1,
              background:
                'linear-gradient(to bottom, rgba(255,255,255,0.2) 0%, transparent 40%, rgba(0,0,0,0.7) 100%)',
            }}
          />

          {/* Top-Left Logo Position with Visibility Anchor */}
          <Box
            sx={{
              position: 'absolute',
              top: { xs: 32, md: 60 },
              left: { xs: 32, md: 60 },
              zIndex: 2,
              p: 2,
              borderRadius: '16px',
              backdropFilter: 'blur(10px)',
            }}
          >
            <Link href='/'>
              <Image
                src={logoImg}
                alt='MojoSim'
                width={140}
                height={40}
                style={{ objectFit: 'contain' }}
              />
            </Link>
          </Box>

          {/* Bottom Branding Content */}
          <Box
            sx={{
              position: 'relative',
              zIndex: 2,
              p: { xs: 4, md: 8 },
              color: '#FFFFFF',
            }}
          >
            <Typography
              variant='h1'
              sx={{
                fontWeight: 800,
                fontSize: { xs: '2rem', md: '3rem', lg: '4rem' },
                lineHeight: 1.1,
                mb: { xs: 1, md: 2 },
                letterSpacing: '-0.04em',
                textShadow: '0 2px 10px rgba(0,0,0,0.3)',
              }}
            >
              Adventure awaits,
              <br />
              <span style={{ color: '#00B093' }}>stay connected.</span>
            </Typography>
            <Typography
              variant='h6'
              sx={{
                color: 'rgba(255,255,255,0.8)',
                fontWeight: 400,
                fontSize: { xs: '1rem', md: '1.25rem' },
                maxWidth: 480,
                display: { xs: 'none', sm: 'block' },
                textShadow: '0 1px 4px rgba(0,0,0,0.2)',
              }}
            >
              Experience seamless data in 190+ countries with our premium global
              eSIM plans.
            </Typography>
          </Box>
        </Box>

        {/* Right Side: Clean Portal (45%) */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#FFFFFF',
            // height: { xs: 'auto', md: '100%' },
            width: { xs: '100%', md: '45%' },
            overflowY: 'auto',
            py: { xs: 6, md: 0 },
          }}
        >
          <Box
            sx={{
              width: { xs: '90%', sm: '85%', md: '80%', lg: '70%' },
              maxWidth: '480px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <LoginForm />
          </Box>
        </Box>
      </Box>
    </GuestGuard>
  )
}
