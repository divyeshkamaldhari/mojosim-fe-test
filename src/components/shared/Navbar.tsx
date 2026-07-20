'use client'
import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import { LANGUAGES } from '@/constants/languages'
import { DESTINATIONS } from '@/constants/destinations'
import { routing, Link, usePathname, useRouter } from '@/i18n/routing'
import {
  Avatar,
  Badge,
  Menu,
  MenuItem,
  IconButton,
  Button,
  TextField,
  Drawer,
  Box,
  List,
  ListItem,
  ListItemText,
  Collapse,
  Divider,
  Stack,
  Typography,
} from '@mui/material'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import SearchIcon from '@mui/icons-material/Search'
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined'
import MenuIcon from '@mui/icons-material/Menu'
import CloseIcon from '@mui/icons-material/Close'
import ExpandLess from '@mui/icons-material/ExpandLess'
import ExpandMore from '@mui/icons-material/ExpandMore'
import ReactCountryFlag from 'react-country-flag'
import logoImg from '@/assets/images/logo.png'
import { useDispatch, useSelector } from 'react-redux'
import {
  selectCurrentUser,
  selectIsAuthenticated,
  logout,
} from '@/store/slices/authSlice'
import { useLogoutMutation } from '@/store/api/authApi'
import { PATH_LIST } from '@/constants/pathlist'
import { API_CONFIG } from '@/config/api.config'
import { useAvailableDestinationsByType } from '@/components/shared/AvailableDestinationsProvider'
import { DestinationFlagBadge } from '@/components/shared/DestinationFlag'
import { useActiveCart } from '@/hooks/useActiveCart'
import { resolveApiUrl } from '@/utils/resolveApiUrl'
import NavbarSearchDialog from '@/components/shared/NavbarSearchDialog'
import { isIsoCountryCode } from '@/utils/providerCountryCode'
import {
  destinationMenuHref,
  mapAvailableDestinationsToOptions,
  type AvailableDestinationsResponse,
  type NavbarDestinationOption,
} from '@/utils/navbar-destination-search'

function fallbackDestinationOptions(): NavbarDestinationOption[] {
  return DESTINATIONS.map(dest => ({
    ...dest,
    countryCode: isIsoCountryCode(dest.id) ? dest.id : '',
    flagUrl: null,
  }))
}

function destinationFlagProps(dest: NavbarDestinationOption) {
  return {
    countryCode: dest.countryCode || (isIsoCountryCode(dest.id) ? dest.id : ''),
    flagUrl: dest.flagUrl,
    label: dest.name,
  }
}

const NAV_LINKS = [
  { label: 'eSIM Installation', href: '/eSIM-Installation' },
  { label: 'FAQs', href: '/faq' },
  { label: 'Plans', href: '/plans' },
  // { label: 'Travel Club', href: '/travel-club' },
  { label: 'Affiliates', href: '/affiliates' },
  // { label: 'For Business', href: '/business' },
]

function normalizePath(path: string): string {
  if (!path) return '/'
  const cleanPath = path.split('?')[0]?.split('#')[0] ?? '/'
  if (cleanPath !== '/' && cleanPath.endsWith('/')) {
    return cleanPath.slice(0, -1)
  }
  return cleanPath || '/'
}

function isActiveNavLink(currentPath: string, href: string): boolean {
  if (!href || href.startsWith('#')) return false
  const current = normalizePath(currentPath)
  const target = normalizePath(href)
  return current === target || current.startsWith(`${target}/`)
}

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const dispatch = useDispatch()
  const currentUser = useSelector(selectCurrentUser)
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const { data: availableByType, isLoading: availableLoading } =
    useAvailableDestinationsByType()
  const { cart } = useActiveCart()
  const [logoutApi] = useLogoutMutation()
  const [destAnchorEl, setDestAnchorEl] = useState<null | HTMLElement>(null)
  const [destinations, setDestinations] = useState<NavbarDestinationOption[]>(
    fallbackDestinationOptions()
  )
  const [destinationQuery, setDestinationQuery] = useState('')
  const [mobileDestinationQuery, setMobileDestinationQuery] = useState('')
  const [searchedDestinations, setSearchedDestinations] = useState<
    NavbarDestinationOption[]
  >(fallbackDestinationOptions())
  const [searchedMobileDestinations, setSearchedMobileDestinations] = useState<
    NavbarDestinationOption[]
  >(fallbackDestinationOptions())
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileDestOpen, setMobileDestOpen] = useState(false)
  const [searchDialogOpen, setSearchDialogOpen] = useState(false)
  const [profileAnchorEl, setProfileAnchorEl] = useState<null | HTMLElement>(
    null
  )
  const [isScrolled, setIsScrolled] = useState(false)
  const normalizedPathname = normalizePath(pathname)
  const isHomePage = pathname === '/'
  const isTransparentNavbar = isHomePage && !isScrolled
  const cartBadgeCount =
    cart?.items.reduce((count, item) => count + item.quantity, 0) ?? 0
  const supportedLanguages = LANGUAGES.filter(lang =>
    routing.locales.includes(
      lang.code.toLowerCase() as (typeof routing.locales)[number]
    )
  )

  const handleDestClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setDestAnchorEl(event.currentTarget)
  }

  const handleProfileMenuOpen = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    setProfileAnchorEl(event.currentTarget)
  }

  const handleProfileMenuClose = () => {
    setProfileAnchorEl(null)
  }

  const handleDestClose = () => {
    setDestAnchorEl(null)
    setDestinationQuery('')
  }

  const handleCartClick = () => {
    router.push('/cart')
  }

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen)
    if (mobileMenuOpen) {
      setMobileDestOpen(false)
      setMobileDestinationQuery('')
    }
  }

  /** Align with real scroll position on load (e.g. refresh while scrolled restores scrollY before first scroll event). */
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (availableLoading) return
    const payload: AvailableDestinationsResponse = {
      data: {
        local: availableByType.local.map(r => ({
          country_code: r.country_code,
          country_name: r.country_name,
          flag_url: r.flag_url,
        })),
        regional: availableByType.regional.map(r => ({
          region_name: r.region_name,
          flag_url: r.flag_url,
        })),
        global: availableByType.global.map(r => ({
          region_name: r.region_name,
          flag_url: r.flag_url,
        })),
      },
    }
    const mapped = mapAvailableDestinationsToOptions(payload)
    setDestinations(mapped.length > 0 ? mapped : fallbackDestinationOptions())
  }, [
    availableByType.global,
    availableByType.local,
    availableByType.regional,
    availableLoading,
  ])

  useEffect(() => {
    const query = destinationQuery.trim()
    if (!query) {
      setSearchedDestinations(destinations)
      return
    }

    const controller = new AbortController()
    const params = new URLSearchParams()
    params.set('q', query)
    ;(async () => {
      try {
        const res = await fetch(
          `${API_CONFIG.BASE_URL}/plans/destinations/available?${params.toString()}`,
          { signal: controller.signal }
        )
        if (!res.ok) {
          setSearchedDestinations([])
          return
        }
        const payload = (await res.json()) as AvailableDestinationsResponse
        setSearchedDestinations(mapAvailableDestinationsToOptions(payload))
      } catch {
        setSearchedDestinations([])
      }
    })()

    return () => controller.abort()
  }, [destinationQuery, destinations])

  useEffect(() => {
    const query = mobileDestinationQuery.trim()
    if (!query) {
      setSearchedMobileDestinations(destinations)
      return
    }

    const controller = new AbortController()
    const params = new URLSearchParams()
    params.set('q', query)
    ;(async () => {
      try {
        const res = await fetch(
          `${API_CONFIG.BASE_URL}/plans/destinations/available?${params.toString()}`,
          { signal: controller.signal }
        )
        if (!res.ok) {
          setSearchedMobileDestinations([])
          return
        }
        const payload = (await res.json()) as AvailableDestinationsResponse
        setSearchedMobileDestinations(
          mapAvailableDestinationsToOptions(payload)
        )
      } catch {
        setSearchedMobileDestinations([])
      }
    })()

    return () => controller.abort()
  }, [mobileDestinationQuery, destinations])

  const fixedCurrency = supportedLanguages[0] ?? LANGUAGES[0]
  const userDisplayName =
    [currentUser?.first_name, currentUser?.last_name]
      .filter(Boolean)
      .join(' ')
      .trim() || 'MojoSim User'
  const userInitials =
    `${currentUser?.first_name?.[0] ?? 'M'}${currentUser?.last_name?.[0] ?? 'S'}`
      .toUpperCase()
      .slice(0, 2)

  const handleLogout = async (onComplete?: () => void) => {
    try {
      await logoutApi().unwrap()
    } catch {
      // Best-effort; local session is cleared in finally
    } finally {
      dispatch(logout())
      handleProfileMenuClose()
      onComplete?.()
    }
  }

  const languageSwitcher = (
    <div className='flex items-center'>
      <div className='flex items-center gap-2'>
        <ReactCountryFlag
          countryCode={fixedCurrency.countryCode}
          svg
          style={{
            height: 27,
            width: 27,
            borderRadius: '100px',
            objectFit: 'cover',
            border: 'unset',
          }}
        />
        <span
          className='whitespace-nowrap font-normal text-[15px] text-black'
          style={{ fontFamily: 'var(--font-lota), sans-serif' }}
        >
          {fixedCurrency.code} - {fixedCurrency.currency} (
          {fixedCurrency.symbol})
        </span>
      </div>
      {/*
      Single currency (USD) only — locale/currency Autocomplete dropdown removed.
      To restore multi-locale switching, re-enable MUI Autocomplete here using `supportedLanguages`.
      */}
    </div>
  )

  return (
    <header
      className={`w-full flex flex-col fixed top-0 z-50 border-b border-[#EBEBEB] transition-all duration-300 
      ${isTransparentNavbar ? 'bg-transparent' : 'bg-white'}`}
    >
      {/* Top Banner */}
      <div className='w-full min-h-[40px] py-2 bg-linear-to-r from-[#C9E9F7] to-[#7DCCBF] flex items-center justify-center font-normal text-sm leading-none tracking-[0] text-center'>
        <p className='px-4 text-center'>
          Abroad for 30+ days? Discover our monthly plans to stay{' '}
          <Link
            href='/plans'
            className='text-[#FF004D]/80 hover:text-[#FF004D] underline decoration-solid decoration-0px underline-offset-2 transition-all duration-300 '
          >
            Connected!
          </Link>
        </p>
      </div>

      {/* Main Navbar */}
      <div className='max-w-[1335px] mx-auto w-full px-5 h-[82px]   flex items-center justify-between transition-all duration-300 relative overflow-hidden'>
        {/* Logo Section */}
        <Link
          href='/'
          className='flex items-center shrink-0 cursor-pointer hover:opacity-90 transition-opacity'
        >
          <Image
            src={logoImg}
            alt='MojoSim Logo'
            width={160}
            height={40}
            style={{ height: 'auto' }}
            className='object-contain w-[120px] md:w-[140px] lg:w-[160px]'
            priority
          />
        </Link>

        {/* Desktop Browser Nav Links (xl and up) */}
        <nav className='hidden xl:flex flex-1 items-center justify-center h-full mx-4'>
          <button
            onClick={handleDestClick}
            className='flex items-center text-[15px] 2xl:text-[15px] font-normal text-black hover:text-[#FF004D] transition-colors duration-300 group h-full whitespace-nowrap mr-[26px]'
          >
            Destinations{' '}
            <KeyboardArrowDownIcon
              className='ml-0.5  transition-transform duration-300'
              sx={{ fontSize: 18 }}
            />
          </button>

          <Menu
            anchorEl={destAnchorEl}
            open={Boolean(destAnchorEl)}
            onClose={handleDestClose}
            disableScrollLock
            anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            transformOrigin={{ vertical: 'top', horizontal: 'left' }}
            MenuListProps={{
              autoFocusItem: false,
              sx: {
                p: 0,
                width: 300,
                overflow: 'visible',
                maxHeight: 'none',
              },
            }}
            slotProps={{
              paper: {
                elevation: 4,
                sx: {
                  mt: -1,
                  width: 300,
                  minWidth: 300,
                  maxWidth: 300,
                  maxHeight: 'none',
                  overflow: 'hidden',
                  borderRadius: '10px',
                  border: '1px solid #E5E7EB',
                  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
                  '& .MuiMenuItem-root': {
                    fontSize: '15px',
                    py: 1.25,
                    px: 2,
                    fontWeight: 400,
                    color: '#000',
                    whiteSpace: 'normal',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    '&:hover': {
                      color: '#000',
                      backgroundColor: '#F3F4F6',
                    },
                  },
                },
              },
            }}
          >
            <Box
              sx={{
                px: 1.5,
                pt: 1.25,
                pb: 1,
                bgcolor: 'background.paper',
              }}
            >
              <TextField
                size='small'
                fullWidth
                autoFocus
                value={destinationQuery}
                onChange={e => setDestinationQuery(e.target.value)}
                placeholder='Search locations or packages'
                onKeyDown={e => e.stopPropagation()}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                    fontSize: '14px',
                    bgcolor: '#fff',
                    '& fieldset': {
                      borderColor: '#E5E7EB',
                    },
                    '&:hover fieldset': {
                      borderColor: '#D1D5DB',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#5BBAB0',
                      borderWidth: '1px',
                    },
                  },
                }}
              />
            </Box>
            <Divider sx={{ borderColor: '#E5E7EB' }} />
            <Box
              sx={{
                bgcolor: 'background.paper',
                pb: 0.5,
                ...(searchedDestinations.length > 8
                  ? {
                      maxHeight: 320,
                      overflowY: 'auto',
                      scrollbarWidth: 'thin',
                      scrollbarColor: '#98A2B3 transparent',
                      '&::-webkit-scrollbar': { width: '8px' },
                      '&::-webkit-scrollbar-track': {
                        background: 'transparent',
                      },
                      '&::-webkit-scrollbar-thumb': {
                        backgroundColor: '#98A2B3',
                        borderRadius: '999px',
                      },
                    }
                  : { overflow: 'visible' }),
              }}
            >
              {destinationQuery.trim() && searchedDestinations.length === 0 ? (
                <Typography
                  sx={{
                    px: 2,
                    py: 1.5,
                    fontSize: '14px',
                    color: '#6B7280',
                  }}
                >
                  No locations found. Try a different search.
                </Typography>
              ) : (
                searchedDestinations.map(dest => (
                  <MenuItem
                    key={dest.id}
                    component={Link}
                    href={destinationMenuHref(dest)}
                    onClick={handleDestClose}
                  >
                    <DestinationFlagBadge {...destinationFlagProps(dest)} />
                    {dest.name}
                  </MenuItem>
                ))
              )}
            </Box>
          </Menu>

          {NAV_LINKS.map(item => {
            const isActive = isActiveNavLink(normalizedPathname, item.href)

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`text-[15px] 2xl:text-[15px] font-normal transition-all duration-300 whitespace-nowrap relative after:content-[""] after:absolute after:h-[2px] after:bg-[#FF004D] after:bottom-[-4px] after:left-0 after:transition-all after:duration-300 mr-[26px] ${
                  isActive
                    ? 'text-black after:w-full'
                    : 'text-black hover:text-black after:w-0 hover:after:w-full'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className='flex items-center lg:gap-x-4 ml-auto'>
          <div className='hidden lg:flex items-center'>{languageSwitcher}</div>

          <div className='flex items-center gap-1 sm:gap-2'>
            <IconButton
              size='small'
              aria-label='search'
              onClick={() => setSearchDialogOpen(true)}
              sx={{
                color: '#111827',
                '&:hover': { backgroundColor: '#F3F4F6' },
              }}
            >
              <SearchIcon fontSize='medium' />
            </IconButton>

            <IconButton
              size='small'
              aria-label='cart'
              onClick={handleCartClick}
              sx={{
                color: '#111827',
                '&:hover': { backgroundColor: '#F3F4F6' },
              }}
            >
              <Badge badgeContent={cartBadgeCount} color='secondary'>
                <ShoppingCartOutlinedIcon fontSize='medium' />
              </Badge>
            </IconButton>
            {isAuthenticated ? (
              <>
                <IconButton
                  onClick={handleProfileMenuOpen}
                  size='small'
                  aria-label='open profile menu'
                  sx={{
                    p: 0,
                    ml: 0.5,
                    border: '1px solid rgba(23, 23, 23, 0.08)',
                    '&:hover': {
                      backgroundColor: '#F3F4F6',
                    },
                  }}
                >
                  <Avatar
                    src={resolveApiUrl(currentUser?.avatar_url)}
                    alt={userDisplayName}
                    sx={{
                      width: { xs: 36, lg: 42 },
                      height: { xs: 36, lg: 42 },
                      bgcolor: '#FF004D',
                      color: '#FFFFFF',
                      fontWeight: 800,
                      fontSize: { xs: '12px', lg: '14px' },
                    }}
                  >
                    {userInitials}
                  </Avatar>
                </IconButton>
                <Menu
                  anchorEl={profileAnchorEl}
                  open={Boolean(profileAnchorEl)}
                  onClose={handleProfileMenuClose}
                  disableScrollLock
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                  transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                  MenuListProps={{
                    disablePadding: true,
                    sx: {
                      p: 0,
                    },
                  }}
                  slotProps={{
                    paper: {
                      elevation: 4,
                      sx: {
                        mt: 1,
                        minWidth: 280,
                        maxHeight: 'none',
                        borderRadius: '10px',
                        overflow: 'hidden',
                        border: '1px solid rgba(0,0,0,0.05)',
                        bgcolor: 'background.paper',
                        '& .MuiMenuItem-root': {
                          fontSize: '15px',
                          py: 1.5,
                          fontWeight: 400,
                          color: '#000',
                          borderRadius: 0,
                          '&:hover': {
                            color: '#FFF',
                            backgroundColor: '#FF004D',
                          },
                        },
                      },
                    },
                  }}
                >
                  <Box
                    sx={{
                      px: 1.5,
                      py: 1.25,
                      bgcolor: 'background.paper',
                      borderBottom: '1px solid rgba(0,0,0,0.08)',
                    }}
                  >
                    <Stack direction='row' spacing={1.25} alignItems='center'>
                      <Avatar
                        src={resolveApiUrl(currentUser?.avatar_url)}
                        alt={userDisplayName}
                        sx={{
                          width: 44,
                          height: 44,
                          bgcolor: '#FF004D',
                          color: '#FFFFFF',
                          fontWeight: 800,
                          fontSize: '14px',
                        }}
                      >
                        {userInitials}
                      </Avatar>
                      <Box minWidth={0}>
                        <Typography variant='subtitle2' fontWeight={800}>
                          {userDisplayName}
                        </Typography>
                        <Typography
                          variant='caption'
                          color='text.secondary'
                          sx={{
                            display: 'block',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {currentUser?.email || 'customer@mojosim.com'}
                        </Typography>
                      </Box>
                    </Stack>
                  </Box>
                  <MenuItem onClick={() => void handleLogout()}>
                    Logout
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Link href={PATH_LIST.LOGIN}>
                <Button
                  variant='contained'
                  disableElevation
                  sx={{
                    backgroundColor: '#FF004D',
                    color: '#FFF',
                    '&:hover': {
                      backgroundColor: '#E60045',
                      color: '#FFF',
                    },
                    fontFamily: 'var(--font-lota), sans-serif',
                    transition: 'all 0.3s ease',
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '15px',
                    borderRadius: '8px',
                    paddingX: '20px',
                    height: '42px',
                  }}
                >
                  Log In
                </Button>
              </Link>
            )}

            <div className='block xl:hidden'>
              <IconButton
                className='!md:hidden'
                size='small'
                onClick={toggleMobileMenu}
                sx={{ color: '#111827' }}
              >
                <MenuIcon fontSize='medium' />
              </IconButton>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}

      <Drawer
        anchor='right'
        open={mobileMenuOpen}
        onClose={toggleMobileMenu}
        sx={{
          '& .MuiDrawer-paper': {
            width: '100%',
            maxWidth: 320,
            padding: 2,
          },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2,
          }}
        >
          <Image
            src={logoImg}
            alt='Logo'
            width={120}
            height={36}
            className='object-contain'
          />
          <IconButton onClick={toggleMobileMenu}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Divider sx={{ mb: 2 }} />

        <List component='nav' sx={{ flex: 1 }}>
          <ListItem
            component='button'
            onClick={() => setMobileDestOpen(!mobileDestOpen)}
            sx={{ borderRadius: 1, mb: 0.5 }}
          >
            <ListItemText
              primary='Destinations'
              slotProps={{ primary: { fontWeight: 700 } }}
            />
            {mobileDestOpen ? <ExpandLess /> : <ExpandMore />}
          </ListItem>
          <Collapse in={mobileDestOpen} timeout='auto' unmountOnExit>
            <List component='div' disablePadding>
              <Box sx={{ px: 2, pb: 1 }}>
                <TextField
                  size='small'
                  fullWidth
                  value={mobileDestinationQuery}
                  onChange={e => setMobileDestinationQuery(e.target.value)}
                  placeholder='Search locations or packages'
                />
              </Box>
              {mobileDestinationQuery.trim() &&
              searchedMobileDestinations.length === 0 ? (
                <Typography
                  sx={{
                    px: 2,
                    py: 1,
                    pl: 4,
                    fontSize: '14px',
                    color: '#6B7280',
                  }}
                >
                  No locations found. Try a different search.
                </Typography>
              ) : (
                searchedMobileDestinations.map(dest => (
                  <ListItem
                    key={dest.id}
                    sx={{
                      pl: 4,
                      borderRadius: 1,
                      gap: 1.5,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                    component={Link}
                    href={destinationMenuHref(dest)}
                    onClick={toggleMobileMenu}
                  >
                    <DestinationFlagBadge {...destinationFlagProps(dest)} />
                    <ListItemText primary={dest.name} />
                  </ListItem>
                ))
              )}
            </List>
          </Collapse>

          {NAV_LINKS.map(link => {
            const isActive = isActiveNavLink(normalizedPathname, link.href)

            return (
              <Link
                key={link.label}
                href={link.href}
                onClick={toggleMobileMenu}
              >
                <ListItem
                  component='button'
                  sx={{
                    borderRadius: 1,
                    mb: 0.5,
                    backgroundColor: isActive
                      ? 'rgba(255,0,77,0.08)'
                      : 'transparent',
                  }}
                >
                  <ListItemText
                    primary={link.label}
                    slotProps={{
                      primary: {
                        fontSize: 14,
                        fontWeight: 600,
                        color: isActive ? '#FF004D' : '#000',
                        fontFamily: 'var(--font-lota), sans-serif',
                      },
                    }}
                  />
                </ListItem>
              </Link>
            )
          })}
        </List>

        <Box
          sx={{
            mt: 'auto',
            pt: 2,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            {languageSwitcher}
          </Box>
          <Divider />
          {isAuthenticated ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Button
                fullWidth
                variant='contained'
                disableElevation
                onClick={() => void handleLogout(toggleMobileMenu)}
                sx={{
                  fontFamily: 'var(--font-lota), sans-serif',
                  backgroundColor: 'rgba(255, 0, 77, 0.1)',
                  color: '#FF004D',
                  textTransform: 'none',
                  fontWeight: 600,
                  borderRadius: '8px',
                  '&:hover': {
                    backgroundColor: '#FF004D',
                    color: '#FFF',
                  },
                }}
              >
                Logout
              </Button>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Link href='/login' onClick={toggleMobileMenu}>
                <Button
                  fullWidth
                  variant='contained'
                  sx={{
                    backgroundColor: '#FF004D',
                    '&:hover': { backgroundColor: '#E60045' },
                    borderRadius: '8px',
                    fontFamily: 'var(--font-lota), sans-serif',
                  }}
                >
                  Log In
                </Button>
              </Link>
              <Link href='/login' onClick={toggleMobileMenu}>
                <Button
                  fullWidth
                  variant='text'
                  sx={{
                    fontFamily: 'var(--font-lota), sans-serif',
                    color: '#111827',
                    fontWeight: 600,
                    '&:hover': {
                      backgroundColor: 'rgba(0,0,0,0.04)',
                      color: '#FF004D',
                    },
                  }}
                >
                  Sign In With Email Code
                </Button>
              </Link>
            </Box>
          )}
        </Box>
      </Drawer>

      <NavbarSearchDialog
        open={searchDialogOpen}
        onClose={() => setSearchDialogOpen(false)}
      />
    </header>
  )
}
