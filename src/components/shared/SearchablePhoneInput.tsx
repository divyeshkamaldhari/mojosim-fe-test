'use client'

import {
  COUNTRIES_WITH_DIAL_CODES,
  type CountryDialCodeOption,
} from '@/constants/countries-with-dial-codes'
import { parsePhoneValue } from '@/utils/parse-phone-value'
import {
  Autocomplete,
  Box,
  Stack,
  TextField,
  type SxProps,
  type Theme,
} from '@mui/material'
import ReactCountryFlag from 'react-country-flag'
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import ClickAwayListener from '@mui/material/ClickAwayListener'

type CountrySearchContextValue = {
  query: string
  setQuery: (value: string) => void
}

const CountrySearchContext = createContext<CountrySearchContextValue | null>(
  null
)

const CountryListbox = forwardRef<
  HTMLUListElement,
  HTMLAttributes<HTMLUListElement>
>(function CountryListbox(props, ref) {
  const search = useContext(CountrySearchContext)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const { children, ...other } = props

  useEffect(() => {
    const focusSearchInput = (): void => {
      searchInputRef.current?.focus({ preventScroll: true })
    }

    focusSearchInput()
    const frame1 = requestAnimationFrame(() => {
      focusSearchInput()
      requestAnimationFrame(focusSearchInput)
    })
    const timeout = window.setTimeout(focusSearchInput, 50)

    return () => {
      cancelAnimationFrame(frame1)
      window.clearTimeout(timeout)
    }
  }, [])

  return (
    <ul ref={ref} {...other}>
      <Box
        component='li'
        role='presentation'
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1,
          listStyle: 'none',
          bgcolor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: 'divider',
          p: 1,
        }}
        onMouseDown={event => event.preventDefault()}
      >
        <TextField
          size='small'
          fullWidth
          placeholder='Search country or code'
          value={search?.query ?? ''}
          onChange={event => search?.setQuery(event.target.value)}
          onKeyDown={event => event.stopPropagation()}
          inputRef={searchInputRef}
          autoFocus
          slotProps={{
            htmlInput: {
              'aria-label': 'Search country or code',
              onMouseDown: (event: ReactMouseEvent<HTMLInputElement>) => {
                event.preventDefault()
                event.stopPropagation()
                event.currentTarget.focus()
              },
            },
          }}
        />
      </Box>
      {children}
    </ul>
  )
})

const filterCountryOptions = (
  options: CountryDialCodeOption[],
  query: string
): CountryDialCodeOption[] => {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery) return options

  return options.filter(
    option =>
      option.name.toLowerCase().includes(normalizedQuery) ||
      option.code.toLowerCase().includes(normalizedQuery) ||
      option.dialCode.toLowerCase().includes(normalizedQuery) ||
      option.dialCode.replace(/-/g, '').includes(normalizedQuery)
  )
}

type SearchablePhoneInputProps = {
  value?: string
  onChange: (value: string) => void
  error?: boolean
  helperText?: string
  codeLabel?: string
  phoneLabel?: string
  phonePlaceholder?: string
  fieldSx?: SxProps<Theme>
  defaultCountryCode?: string
}

export function SearchablePhoneInput({
  value = '',
  onChange,
  error,
  helperText,
  codeLabel = 'Code',
  phoneLabel = 'Phone Number (Optional)',
  phonePlaceholder = '(555) 000-0000',
  fieldSx,
  defaultCountryCode = 'US',
}: SearchablePhoneInputProps) {
  const [countrySearchQuery, setCountrySearchQuery] = useState('')
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const codeFieldRef = useRef<HTMLDivElement>(null)

  const { country, number } = useMemo(
    () => parsePhoneValue(value, defaultCountryCode),
    [value, defaultCountryCode]
  )

  const filteredCountries = useMemo(
    () => filterCountryOptions(COUNTRIES_WITH_DIAL_CODES, countrySearchQuery),
    [countrySearchQuery]
  )

  const searchContextValue = useMemo(
    () => ({
      query: countrySearchQuery,
      setQuery: setCountrySearchQuery,
    }),
    [countrySearchQuery]
  )

  const openDropdown = useCallback(() => {
    setCountrySearchQuery('')
    setDropdownOpen(true)
  }, [])

  const closeDropdown = useCallback(() => {
    setCountrySearchQuery('')
    setDropdownOpen(false)
  }, [])

  const handleCountryChange = (
    _event: unknown,
    newCountry: CountryDialCodeOption | null
  ) => {
    if (newCountry) {
      onChange(`${newCountry.dialCode} ${number}`)
    }
  }

  const handleNumberChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const val = event.target.value.replace(/[^0-9\s\-()]/g, '')
    onChange(`${country.dialCode} ${val}`)
  }

  const handleCountrySelect = (
    event: unknown,
    newCountry: CountryDialCodeOption | null
  ) => {
    handleCountryChange(event, newCountry)
    closeDropdown()
  }

  const toggleDropdown = useCallback(() => {
    setCountrySearchQuery('')
    setDropdownOpen(current => !current)
  }, [])

  const handlePopupIndicatorMouseDown = (
    event: ReactMouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault()
    event.stopPropagation()
  }

  const handlePopupIndicatorClick = (
    event: ReactMouseEvent<HTMLButtonElement>
  ) => {
    event.stopPropagation()
    toggleDropdown()
  }

  const handleCodeFieldMouseDown = (event: ReactMouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement
    if (
      target.closest(
        '.MuiAutocomplete-popupIndicator, .MuiAutocomplete-endAdornment'
      )
    ) {
      return
    }

    event.preventDefault()
    event.stopPropagation()
    openDropdown()
  }

  const handleClickAway = (event: globalThis.MouseEvent | TouchEvent) => {
    if (!dropdownOpen) return

    const target = event.target
    if (!(target instanceof Node)) return
    if (codeFieldRef.current?.contains(target)) return
    if (
      target instanceof Element &&
      target.closest('.MuiAutocomplete-popper')
    ) {
      return
    }

    closeDropdown()
  }

  return (
    <CountrySearchContext.Provider value={searchContextValue}>
      <Stack
        direction='row'
        spacing={1.5}
        alignItems='flex-start'
        sx={{ width: '100%' }}
      >
        <ClickAwayListener onClickAway={handleClickAway}>
          <Box
            ref={codeFieldRef}
            sx={{
              flexShrink: 0,
              width: { xs: 100, sm: 104 },
            }}
          >
            <Autocomplete
              options={filteredCountries}
              getOptionLabel={option => option.dialCode}
              getOptionKey={option => option.code}
              isOptionEqualToValue={(option, selected) =>
                option.code === selected.code
              }
              value={country}
              onChange={handleCountrySelect}
              disableClearable
              open={dropdownOpen}
              filterOptions={options => options}
              onOpen={openDropdown}
              onClose={closeDropdown}
              slotProps={{
                popper: {
                  placement: 'bottom-start',
                  sx: {
                    minWidth: { xs: 300, sm: 340 },
                    width: 'auto !important',
                  },
                },
                paper: {
                  sx: {
                    minWidth: { xs: 300, sm: 340 },
                  },
                },
                listbox: {
                  component: CountryListbox,
                  sx: {
                    maxHeight: 280,
                    p: 0,
                  },
                },
                popupIndicator: {
                  disableRipple: true,
                  onMouseDown: handlePopupIndicatorMouseDown,
                  onClick: handlePopupIndicatorClick,
                  sx: {
                    width: 20,
                    height: 20,
                    minWidth: 20,
                    minHeight: 20,
                    p: 0,
                    m: 0,
                    borderRadius: '4px',
                    '&:hover': {
                      bgcolor: 'rgba(0, 0, 0, 0.04)',
                    },
                    '& .MuiSvgIcon-root': {
                      fontSize: 18,
                    },
                  },
                },
              }}
              sx={{
                width: '100%',
                ...(fieldSx ?? {}),
                '& .MuiAutocomplete-inputRoot': {
                  cursor: 'pointer',
                  pr: '20px !important',
                  pl: '8px !important',
                  minHeight: '56px',
                  boxSizing: 'border-box',
                  alignItems: 'center',
                },
                '& .MuiAutocomplete-input': {
                  pointerEvents: 'none',
                  minWidth: 0,
                  width: 'auto',
                  flexGrow: 0,
                  flexShrink: 1,
                  py: 0,
                  px: '2px !important',
                },
                '& .MuiAutocomplete-endAdornment': {
                  pointerEvents: 'auto',
                  top: '50%',
                  right: 4,
                  transform: 'translateY(-50%)',
                  display: 'flex',
                  alignItems: 'center',
                  width: 20,
                  height: 20,
                },
              }}
              renderOption={(props, option) => {
                const { key: _key, ...optionProps } = props
                return (
                  <Box
                    component='li'
                    key={option.code}
                    {...optionProps}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      fontSize: 14,
                      py: 1,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <ReactCountryFlag
                      countryCode={option.code}
                      svg
                      style={{
                        width: '20px',
                        height: '15px',
                        objectFit: 'cover',
                        flexShrink: 0,
                      }}
                    />
                    <Box
                      component='span'
                      sx={{ fontWeight: 600, flexShrink: 0 }}
                    >
                      {option.dialCode}
                    </Box>
                    <Box
                      component='span'
                      sx={{ color: '#64748B', flexShrink: 0 }}
                    >
                      {option.name}
                    </Box>
                  </Box>
                )
              }}
              renderInput={params => (
                <TextField
                  {...params}
                  label={codeLabel}
                  error={error}
                  sx={{
                    ...(fieldSx ?? {}),
                    width: '100%',
                    '& .MuiOutlinedInput-root': {
                      minHeight: '56px',
                      boxSizing: 'border-box',
                      alignItems: 'center',
                    },
                  }}
                  slotProps={{
                    htmlInput: {
                      ...params.inputProps,
                      readOnly: true,
                    },
                    input: {
                      ...params.InputProps,
                      onMouseDown: handleCodeFieldMouseDown,
                      startAdornment: (
                        <>
                          <Box
                            component='span'
                            sx={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              mr: 0.25,
                              ml: 0,
                              flexShrink: 0,
                            }}
                          >
                            <ReactCountryFlag
                              countryCode={country.code}
                              svg
                              style={{
                                width: '20px',
                                height: '14px',
                                objectFit: 'cover',
                                borderRadius: '2px',
                              }}
                            />
                          </Box>
                          {params.InputProps.startAdornment}
                        </>
                      ),
                    },
                  }}
                />
              )}
            />
          </Box>
        </ClickAwayListener>
        <TextField
          label={phoneLabel}
          value={number}
          onChange={handleNumberChange}
          fullWidth
          error={error}
          helperText={helperText}
          placeholder={phonePlaceholder}
          sx={{
            ...(fieldSx ?? {}),
            '& .MuiOutlinedInput-root': {
              minHeight: '56px',
              boxSizing: 'border-box',
            },
          }}
        />
      </Stack>
    </CountrySearchContext.Provider>
  )
}
