'use client'

import { SIGNAL } from '@/components/dashboard/dashboardTheme'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from '@mui/material'

type ConfirmDialogProps = Readonly<{
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  onConfirm: () => void
  onCancel: () => void
}>

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Continue',
  cancelLabel = 'Stay here',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      maxWidth='xs'
      fullWidth
      sx={{ zIndex: theme => theme.zIndex.modal + 2 }}
      PaperProps={{
        sx: {
          borderRadius: 3,
          p: 0.5,
        },
      }}
    >
      <DialogTitle
        sx={{
          fontWeight: 800,
          fontSize: 18,
          color: SIGNAL.ink,
          pb: 0.5,
        }}
      >
        {title}
      </DialogTitle>
      <DialogContent>
        <Typography
          sx={{ fontSize: 14, color: SIGNAL.inkDim, lineHeight: 1.55 }}
        >
          {message}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 2.5, pb: 2.5, pt: 0 }}>
        <Stack direction='row' spacing={1.25} width='100%'>
          <Button
            variant='outlined'
            onClick={onCancel}
            fullWidth
            sx={{
              borderColor: SIGNAL.ruleStrong,
              color: SIGNAL.ink,
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': {
                borderColor: SIGNAL.ink,
                backgroundColor: 'rgba(0,0,0,0.02)',
              },
            }}
          >
            {cancelLabel}
          </Button>
          <Button
            variant='contained'
            onClick={onConfirm}
            fullWidth
            sx={{
              backgroundColor: SIGNAL.brand,
              textTransform: 'none',
              fontWeight: 700,
              '&:hover': { backgroundColor: SIGNAL.brandDeep },
            }}
          >
            {confirmLabel}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  )
}
