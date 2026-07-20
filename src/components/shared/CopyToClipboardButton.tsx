'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import CheckRoundedIcon from '@mui/icons-material/CheckRounded'
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded'
import { IconButton, Tooltip, type SxProps, type Theme } from '@mui/material'

const COPIED_FEEDBACK_MS = 2000
const COPIED_GREEN = '#16A34A'

type CopyToClipboardButtonProps = Readonly<{
  value: string
  ariaLabel?: string
  iconButtonSx?: SxProps<Theme>
  copiedLabel?: string
}>

export default function CopyToClipboardButton({
  value,
  ariaLabel = 'Copy',
  iconButtonSx,
  copiedLabel = 'Copied',
}: CopyToClipboardButtonProps) {
  const [copied, setCopied] = useState(false)
  const [hoverOpen, setHoverOpen] = useState(false)
  const timeoutRef = useRef<number | null>(null)
  const tooltipOpen = copied || hoverOpen

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
      timeoutRef.current = window.setTimeout(() => {
        setCopied(false)
      }, COPIED_FEEDBACK_MS)
    } catch {
      setCopied(false)
    }
  }, [value])

  return (
    <Tooltip
      title={copied ? copiedLabel : ariaLabel}
      placement='top'
      open={tooltipOpen}
      onOpen={() => setHoverOpen(true)}
      onClose={() => {
        if (!copied) {
          setHoverOpen(false)
        }
      }}
      slotProps={{
        popper: {
          modifiers: [
            {
              name: 'offset',
              options: {
                offset: [0, -2],
              },
            },
          ],
        },
      }}
    >
      <IconButton
        onClick={() => void handleCopy()}
        size='small'
        aria-label={ariaLabel}
        sx={iconButtonSx}
      >
        {copied ? (
          <CheckRoundedIcon sx={{ fontSize: 18, color: COPIED_GREEN }} />
        ) : (
          <ContentCopyRoundedIcon fontSize='small' />
        )}
      </IconButton>
    </Tooltip>
  )
}
