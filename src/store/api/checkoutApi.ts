import { baseApi } from './baseApi'
import type { ApiSuccessResponse } from '@/types/api'
import type { Cart } from '@/types/cart'
import type { LoginResponseData } from '@/types/auth'

export type CheckoutIdentifyRequest = {
  email: string
  first_name: string
  last_name: string
  phone?: string | null
  locale?: string
  currency?: string
}

export type CheckoutIdentifyResponse = LoginResponseData & {
  cart: Cart
}

export const checkoutApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: builder => ({
    identifyCheckout: builder.mutation<
      CheckoutIdentifyResponse,
      CheckoutIdentifyRequest
    >({
      query: body => ({
        url: '/checkout/identify',
        method: 'POST',
        body,
      }),
      transformResponse: (
        response: ApiSuccessResponse<CheckoutIdentifyResponse>
      ) => response.data,
      invalidatesTags: ['Cart', 'User'],
    }),
  }),
})

export const { useIdentifyCheckoutMutation } = checkoutApi
