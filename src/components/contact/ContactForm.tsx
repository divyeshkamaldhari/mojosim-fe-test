'use client'

import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useTranslations } from 'next-intl'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'

import { useSubmitContactMutation } from '@/store/api/contactApi'

/** Validation limits (aligned with backend CreateContactSubmissionSchema and i18n) */
const CONTACT_FORM_LIMITS = {
  fullName: { min: 2, max: 100 },
  email: { min: 1, max: 254 },
  phone: { min: 7, max: 15 },
  message: { min: 10, max: 2000 },
} as const

const PHONE_PATTERN = /^[\d\s+().\-/]+$/
const FULL_NAME_PATTERN = /^(?=.*\p{L})[\p{L}\s'.-]+$/u

const noEdgeWhitespaceMessage = (tErrors: (key: string) => string) => ({
  message: tErrors('noEdgeWhitespace'),
})

function createContactFormSchema(tErrors: (key: string) => string) {
  const { fullName, email, phone, message } = CONTACT_FORM_LIMITS

  const nonEmptyPhone = z
    .string()
    .min(phone.min, { message: tErrors('phoneMin') })
    .max(phone.max, { message: tErrors('phoneMax') })
    .regex(PHONE_PATTERN, { message: tErrors('phoneInvalid') })
    .refine(val => val.replaceAll(/\D/g, '').length >= phone.min, {
      message: tErrors('phoneDigitsMin'),
    })

  return z.object({
    fullName: z
      .string()
      .refine(val => val === val.trim(), noEdgeWhitespaceMessage(tErrors))
      .transform(val => val.trim())
      .pipe(
        z
          .string()
          .min(fullName.min, { message: tErrors('fullNameMin') })
          .max(fullName.max, { message: tErrors('fullNameMax') })
          .regex(FULL_NAME_PATTERN, { message: tErrors('fullNameInvalid') })
      ),

    email: z
      .string()
      .refine(val => val === val.trim(), noEdgeWhitespaceMessage(tErrors))
      .transform(val => val.trim())
      .pipe(
        z
          .string()
          .max(email.max, { message: tErrors('emailMax') })
          .email({ message: tErrors('emailInvalid') })
      ),

    phone: z
      .string()
      .refine(val => val === val.trim(), noEdgeWhitespaceMessage(tErrors))
      .transform(val => val.trim())
      .pipe(z.union([z.literal(''), nonEmptyPhone])),

    message: z
      .string()
      .refine(val => val === val.trim(), noEdgeWhitespaceMessage(tErrors))
      .transform(val => val.trim())
      .pipe(
        z
          .string()
          .min(message.min, { message: tErrors('messageMin') })
          .max(message.max, { message: tErrors('messageMax') })
      ),
  })
}

type ContactFormValues = z.infer<ReturnType<typeof createContactFormSchema>>

export default function ContactForm() {
  const t = useTranslations('ContactForm')
  const tErrors = useTranslations('ContactForm.errors')
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [feedbackKind, setFeedbackKind] = useState<'success' | 'error'>(
    'success'
  )
  const [feedbackMessage, setFeedbackMessage] = useState('')
  const [submitContact, { isLoading: isContactSubmitting }] =
    useSubmitContactMutation()

  const closeFeedback = () => {
    setFeedbackOpen(false)
    setFeedbackMessage('')
  }

  const schema = useMemo(() => createContactFormSchema(tErrors), [tErrors])

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      message: '',
    },
  })

  const onSubmit = async (values: ContactFormValues) => {
    const body = {
      full_name: values.fullName,
      email: values.email,
      message: values.message,
      ...(values.phone.length > 0 ? { phone: values.phone } : {}),
    }

    try {
      const result = await submitContact(body).unwrap()
      const messageFromApi =
        typeof result.data?.message === 'string' &&
        result.data.message.length > 0
          ? result.data.message
          : t('success')
      setFeedbackKind('success')
      setFeedbackMessage(messageFromApi)
      setFeedbackOpen(true)
      reset()
    } catch {
      setFeedbackKind('error')
      setFeedbackMessage(tErrors('submitFailedDialog'))
      setFeedbackOpen(true)
    }
  }

  const fieldShellClass = 'mx-auto w-full max-w-[418px]'

  const inputClass =
    'box-border h-[53px] w-full max-w-[418px]   px-4 text-[14px] border border-[#DEDEDE] rounded-[10px] font-normal text-[16px] leading-[1.2] tracking-normal text-black placeholder:text-[#646569] outline-none transition-[box-shadow,border-color] focus:border-[#00B894] '

  const textareaClass =
    'box-border py-[16px] px-[24px] min-h-[165px] w-full max-w-[418px] resize-none ] border border-[#DEDEDE] rounded-[10px] font-normal text-[16px] leading-[1.2] tracking-normal text-black placeholder:text-[#646569]  outline-none transition-[box-shadow,border-color] focus:border-[#00B894]'

  const buttonClass =
    'box-border flex h-[53px] w-full max-w-[418px] shrink-0 items-center justify-center rounded-lg bg-[#00B894] px-4 text-[15px] font-semibold text-white shadow-sm transition-[background-color,box-shadow,transform] hover:bg-[#009e80] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-[#00B894]'

  return (
    <>
      <Dialog
        open={feedbackOpen}
        onClose={closeFeedback}
        aria-labelledby='contact-feedback-title'
        aria-describedby='contact-feedback-description'
        fullWidth
        maxWidth='sm'
      >
        <DialogTitle
          id='contact-feedback-title'
          className='text-lg font-semibold text-[#111827]'
        >
          {feedbackKind === 'success'
            ? t('dialogSuccessTitle')
            : t('dialogErrorTitle')}
        </DialogTitle>
        <DialogContent>
          <Typography
            id='contact-feedback-description'
            variant='body1'
            className='text-[#374151] leading-relaxed'
          >
            {feedbackMessage}
          </Typography>
        </DialogContent>
        <DialogActions className='px-6 pb-4'>
          <Button
            type='button'
            onClick={closeFeedback}
            variant='contained'
            className='rounded-lg capitalize'
            sx={{
              backgroundColor:
                feedbackKind === 'success' ? '#00B894' : '#374151',
              '&:hover': {
                backgroundColor:
                  feedbackKind === 'success' ? '#009e80' : '#1F2937',
              },
            }}
          >
            {t('dialogClose')}
          </Button>
        </DialogActions>
      </Dialog>

      <section className='w-full pb-[50px] sm:pb-[70px] md:pb-[90px]'>
        <div className='mx-auto w-full max-w-[1335px] px-5'>
          <div className='mx-auto box-border flex w-full max-w-[978px] min-h-[638px] flex-col border border-[#DEDEDE] rounded-[12px] md:rounded-[20px] bg-[#F5FBFF] py-[30px] md:py-[40px]  lg:py-[60px] px-[15px] md:overflow-y-auto'>
            <header className='mb-6 shrink-0 text-center md:mb-8'>
              <h2 className='font-normal text-[24px] md:text-[26px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-center text-[black] mb-[8px]'>
                {t('title')}
              </h2>
              <p className='font-normal text-[14px] md:text-[16px] lg:text-[18px] leading-[100%] tracking-normal text-centerfont-normal leading-[1.2] tracking-normal text-center text-black'>
                {t('subtitle')}
              </p>
            </header>

            <form
              className='flex flex-1 flex-col items-center gap-4'
              onSubmit={handleSubmit(onSubmit)}
              noValidate
            >
              <div className={fieldShellClass}>
                <label htmlFor='contact-fullName' className='sr-only'>
                  {t('fullNameLabel')}
                </label>
                <input
                  id='contact-fullName'
                  type='text'
                  autoComplete='name'
                  placeholder={t('fullNamePlaceholder')}
                  aria-invalid={errors.fullName ? 'true' : 'false'}
                  aria-describedby={
                    errors.fullName ? 'contact-fullName-error' : undefined
                  }
                  className={inputClass}
                  maxLength={CONTACT_FORM_LIMITS.fullName.max}
                  autoCapitalize='words'
                  {...register('fullName')}
                />
                {errors.fullName ? (
                  <p
                    id='contact-fullName-error'
                    className='mt-1.5 text-[12px] text-[#DC2626]'
                    role='alert'
                  >
                    {errors.fullName.message}
                  </p>
                ) : null}
              </div>

              <div className={fieldShellClass}>
                <label htmlFor='contact-email' className='sr-only'>
                  {t('emailLabel')}
                </label>
                <input
                  id='contact-email'
                  type='email'
                  autoComplete='email'
                  inputMode='email'
                  placeholder={t('emailPlaceholder')}
                  aria-invalid={errors.email ? 'true' : 'false'}
                  aria-describedby={
                    errors.email ? 'contact-email-error' : undefined
                  }
                  className={inputClass}
                  maxLength={CONTACT_FORM_LIMITS.email.max}
                  {...register('email')}
                />
                {errors.email ? (
                  <p
                    id='contact-email-error'
                    className='mt-1.5 text-[12px] text-[#DC2626]'
                    role='alert'
                  >
                    {errors.email.message}
                  </p>
                ) : null}
              </div>

              <div className={fieldShellClass}>
                <label htmlFor='contact-phone' className='sr-only'>
                  {t('phoneLabel')}
                </label>
                <input
                  id='contact-phone'
                  type='tel'
                  autoComplete='tel'
                  placeholder={t('phonePlaceholder')}
                  aria-invalid={errors.phone ? 'true' : 'false'}
                  aria-describedby={
                    errors.phone ? 'contact-phone-error' : undefined
                  }
                  className={inputClass}
                  maxLength={CONTACT_FORM_LIMITS.phone.max}
                  {...register('phone')}
                  onInput={e => {
                    const input = e.currentTarget
                    input.value = input.value.replace(/[^\d\s+().\-/]/g, '')
                  }}
                />
                {errors.phone ? (
                  <p
                    id='contact-phone-error'
                    className='mt-1.5 text-[12px] text-[#DC2626]'
                    role='alert'
                  >
                    {errors.phone.message}
                  </p>
                ) : null}
              </div>

              <div
                className={`${fieldShellClass} flex min-h-0 w-full flex-1 flex-col`}
              >
                <label htmlFor='contact-message' className='sr-only'>
                  {t('messageLabel')}
                </label>
                <textarea
                  id='contact-message'
                  rows={5}
                  placeholder={t('messagePlaceholder')}
                  aria-invalid={errors.message ? 'true' : 'false'}
                  aria-describedby={
                    errors.message ? 'contact-message-error' : undefined
                  }
                  className={`${textareaClass} flex-1`}
                  maxLength={CONTACT_FORM_LIMITS.message.max}
                  {...register('message')}
                />
                {errors.message ? (
                  <p
                    id='contact-message-error'
                    className='mt-1.5 text-[12px] text-[#DC2626]'
                    role='alert'
                  >
                    {errors.message.message}
                  </p>
                ) : null}
              </div>

              <button
                type='submit'
                disabled={isSubmitting || isContactSubmitting}
                className={`${fieldShellClass} ${buttonClass}`}
              >
                {isSubmitting || isContactSubmitting
                  ? t('submitting')
                  : t('submit')}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  )
}
