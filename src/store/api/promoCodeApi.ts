import { baseApi } from './baseApi'

export type ValidatePromoCodeBody = {
  code: string
  email: string
  subtotal: number
}

export type ValidatePromoCodeResponse = {
  success: boolean
  data: {
    valid: true
    promo_code_id: number
    promo_code: string
    discount_percent: number
    subtotal: string
    discount_amount: string
    total: string
  }
}

export const promoCodeApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    validatePromoCode: builder.mutation<
      ValidatePromoCodeResponse,
      ValidatePromoCodeBody
    >({
      query: body => ({
        url: '/promo-codes/validate',
        method: 'POST',
        body,
      }),
    }),
  }),
})

export const { useValidatePromoCodeMutation } = promoCodeApi
