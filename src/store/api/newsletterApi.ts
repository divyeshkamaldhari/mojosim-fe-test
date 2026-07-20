import { baseApi } from './baseApi'

export type SubscribeNewsletterBody = {
  email: string
  terms_accepted: true
}

export type SubscribeNewsletterResponse = {
  success: boolean
  data: {
    message: string
  }
}

export const newsletterApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    subscribeNewsletter: builder.mutation<
      SubscribeNewsletterResponse,
      SubscribeNewsletterBody
    >({
      query: body => ({
        url: '/newsletter/subscribe',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Subscription'],
    }),
  }),
})

export const { useSubscribeNewsletterMutation } = newsletterApi
