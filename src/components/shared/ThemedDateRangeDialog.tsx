'use client'

import { useEffect, useMemo, useState } from 'react'

import { Close } from '@mui/icons-material'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormHelperText,
  IconButton,
  useMediaQuery,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import {
  PickersDay,
  type PickersDayProps,
} from '@mui/x-date-pickers/PickersDay'
import dayjs, { type Dayjs } from 'dayjs'

type DateRangeValue = readonly [Dayjs | null, Dayjs | null]

type RangePickersDayProps = PickersDayProps<Dayjs> &
  Readonly<{
    rangeStart: Dayjs | null
    rangeEndPreview: Dayjs | null
    rangeEndCommitted: Dayjs | null
    onHoverDay: (day: Dayjs | null) => void
  }>

function RangePickersDay(props: RangePickersDayProps) {
  const {
    day,
    outsideCurrentMonth,
    rangeStart,
    rangeEndPreview,
    rangeEndCommitted,
    onHoverDay,
    ...other
  } = props

  const start = rangeStart?.startOf('day') ?? null
  const endPreview = rangeEndPreview?.startOf('day') ?? null
  const endCommitted = rangeEndCommitted?.startOf('day') ?? null

  const isStart = Boolean(start && day.isSame(start, 'day'))
  const isEnd = Boolean(endCommitted && day.isSame(endCommitted, 'day'))
  const isInRange = Boolean(
    start &&
    endPreview &&
    (day.isAfter(start, 'day') || isStart) &&
    (day.isBefore(endPreview, 'day') ||
      Boolean(endPreview && day.isSame(endPreview, 'day')))
  )

  return (
    <Box
      sx={{
        position: 'relative',
        ...(isInRange && !outsideCurrentMonth
          ? {
              bgcolor: 'rgba(0, 176, 147, 0.15)',
              borderRadius: 0,
            }
          : null),
        ...(isStart && !outsideCurrentMonth
          ? {
              borderTopLeftRadius: 999,
              borderBottomLeftRadius: 999,
            }
          : null),
        ...(isEnd && !outsideCurrentMonth
          ? {
              borderTopRightRadius: 999,
              borderBottomRightRadius: 999,
            }
          : null),
      }}
      onPointerEnter={event => {
        // Hover preview is a desktop enhancement; ignore touch pointers.
        if (event.pointerType !== 'mouse') return
        if (outsideCurrentMonth || other.disabled) return
        onHoverDay(day)
      }}
    >
      <PickersDay
        {...other}
        day={day}
        outsideCurrentMonth={outsideCurrentMonth}
        selected={Boolean(isStart || isEnd)}
        sx={{
          ...(isStart || isEnd
            ? {
                bgcolor: 'var(--primary) !important',
                color: '#fff !important',
              }
            : null),
          ...(isInRange && !(isStart || isEnd)
            ? {
                bgcolor: 'transparent',
              }
            : null),
          '&.Mui-selected:hover': {
            bgcolor: 'rgba(0, 176, 147, 0.9) !important',
          },
        }}
      />
    </Box>
  )
}

type ThemedDateRangeDialogProps = Readonly<{
  open: boolean
  value: DateRangeValue
  minDate?: Dayjs
  title?: string
  cancelLabel?: string
  applyLabel?: string
  onClose: () => void
  onApply: (nextRange: DateRangeValue) => void
}>

export default function ThemedDateRangeDialog({
  open,
  value,
  minDate,
  title = 'Select date range',
  cancelLabel = 'Cancel',
  applyLabel = 'Apply',
  onClose,
  onApply,
}: ThemedDateRangeDialogProps) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const minSelectableDate = useMemo(
    () => (minDate ?? dayjs()).startOf('day'),
    [minDate]
  )

  const [pendingRange, setPendingRange] = useState<DateRangeValue>([null, null])
  const [rangeStep, setRangeStep] = useState<'start' | 'end'>('start')
  const [hoveredDay, setHoveredDay] = useState<Dayjs | null>(null)
  const [rangeError, setRangeError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    let [nextStart, nextEnd] = value
    if (nextStart?.isBefore(minSelectableDate, 'day')) nextStart = null
    if (nextEnd?.isBefore(minSelectableDate, 'day')) nextEnd = null
    if (nextStart && nextEnd && nextStart.isAfter(nextEnd, 'day'))
      nextEnd = null

    setPendingRange([nextStart, nextEnd])
    let nextStep: 'start' | 'end' = 'start'
    if (nextStart && !nextEnd) {
      nextStep = 'end'
    }
    setRangeStep(nextStep)
    setHoveredDay(null)
    setRangeError(null)
  }, [minSelectableDate, open, value])

  const CalendarDay = useMemo(() => {
    const [rangeStart, rangeEnd] = pendingRange
    let endPreview: Dayjs | null = rangeEnd
    if (rangeStep === 'end' && rangeStart && !rangeEnd && hoveredDay) {
      endPreview = hoveredDay
    }

    return function CalendarDaySlot(dayProps: PickersDayProps<Dayjs>) {
      return (
        <RangePickersDay
          {...dayProps}
          rangeStart={rangeStart}
          rangeEndPreview={endPreview}
          rangeEndCommitted={rangeEnd}
          onHoverDay={setHoveredDay}
        />
      )
    }
  }, [hoveredDay, pendingRange, rangeStep])

  const applyDisabled = useMemo(() => {
    const [start, end] = pendingRange
    if (rangeError) return true
    if (!start?.isValid() || !end?.isValid()) return true
    const s = start.startOf('day')
    const e = end.startOf('day')
    if (
      s.isBefore(minSelectableDate, 'day') ||
      e.isBefore(minSelectableDate, 'day')
    )
      return true
    if (s.isAfter(e, 'day')) return true
    return false
  }, [minSelectableDate, pendingRange, rangeError])

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth='xs'
      fullScreen={isMobile}
      PaperProps={{
        sx: {
          m: { xs: 0, sm: 2 },
          borderRadius: { xs: 0, sm: 2 },
        },
      }}
    >
      <DialogTitle className='flex items-center justify-between'>
        <span>{title}</span>
        <IconButton aria-label='Close' onClick={onClose} size='small'>
          <Close fontSize='small' />
        </IconButton>
      </DialogTitle>
      <DialogContent
        sx={{
          pt: { xs: 2, sm: 3 },
          px: { xs: 2, sm: 3 },
          pb: 2,
          overflowX: 'visible',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          alignItems: 'center',
        }}
      >
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DateCalendar
            value={pendingRange[rangeStep === 'start' ? 0 : 1]}
            onChange={clicked => {
              setRangeError(null)
              setHoveredDay(null)

              const d = clicked?.startOf('day') ?? null
              if (!d?.isValid()) return
              if (d.isBefore(minSelectableDate, 'day')) return

              const [currentStart] = pendingRange

              if (rangeStep === 'start') {
                setPendingRange([d, null])
                setRangeStep('end')
                return
              }

              if (!currentStart) {
                setPendingRange([d, null])
                setRangeStep('end')
                return
              }

              if (d.isBefore(currentStart, 'day')) {
                setPendingRange([d, currentStart])
              } else {
                setPendingRange([currentStart, d])
              }
              setRangeStep('start')
            }}
            disablePast
            minDate={minSelectableDate}
            slots={{ day: CalendarDay }}
            sx={{
              width: { xs: '100%', sm: 360 },
              maxWidth: { xs: 360, sm: 360 },
              fontFamily: theme.typography.fontFamily,
              '& .MuiPickersYear-yearButton.Mui-selected, & .MuiPickersYear-root .Mui-selected':
                {
                  backgroundColor: 'var(--primary) !important',
                  color: '#fff !important',
                },
              '& .MuiPickersMonth-monthButton.Mui-selected, & .MuiPickersMonth-root .Mui-selected':
                {
                  backgroundColor: 'var(--primary) !important',
                  color: '#fff !important',
                },
              '& .MuiPickersYear-yearButton.Mui-selected:hover, & .MuiPickersMonth-monthButton.Mui-selected:hover':
                {
                  backgroundColor: 'rgba(0, 176, 147, 0.9) !important',
                },
            }}
          />
        </LocalizationProvider>

        {rangeError ? (
          <FormHelperText error sx={{ mx: 0, width: '100%', maxWidth: 360 }}>
            {rangeError}
          </FormHelperText>
        ) : null}
      </DialogContent>
      <DialogActions
        sx={{
          px: { xs: 2, sm: 3 },
          pb: { xs: 2, sm: 2 },
        }}
      >
        <Button
          onClick={onClose}
          variant='text'
          sx={{ color: '#2C2C2C', textTransform: 'none' }}
        >
          {cancelLabel}
        </Button>
        <Button
          onClick={() => {
            const [start, end] = pendingRange
            if (!start?.isValid() || !end?.isValid()) {
              setRangeError('Please select a start and end date.')
              return
            }

            const s = start.startOf('day')
            const e = end.startOf('day')
            if (
              s.isBefore(minSelectableDate, 'day') ||
              e.isBefore(minSelectableDate, 'day')
            ) {
              setRangeError('Dates cannot be in the past.')
              return
            }
            if (s.isAfter(e, 'day')) {
              setRangeError('End date must be on or after the start date.')
              return
            }

            onApply([s, e])
          }}
          variant='contained'
          disableElevation
          disabled={applyDisabled}
          sx={{
            textTransform: 'none',
            borderRadius: '10px',
            backgroundColor: 'var(--primary)',
            color: '#fff',
            boxShadow: 'none',
            '&:hover': {
              backgroundColor: 'rgba(0, 176, 147, 0.9)',
            },
          }}
        >
          {applyLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
