import { baseApi } from './baseApi'

export type ContactSubmissionBody = {
  full_name: string
  email: string
  message: string
  phone?: string | null
}

export type ContactSubmitResponse = {
  success: boolean
  data: {
    message: string
  }
}

export const contactApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    submitContact: builder.mutation<
      ContactSubmitResponse,
      ContactSubmissionBody
    >({
      query: body => ({
        url: '/contact',
        method: 'POST',
        body,
      }),
    }),
  }),
})

export const { useSubmitContactMutation } = contactApi
