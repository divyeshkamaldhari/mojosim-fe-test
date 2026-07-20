import { baseApi } from './baseApi'
import type { ApiSuccessResponse } from '@/types/api'
import type { Cart, UpsertCartItemRequest } from '@/types/cart'

type MessageResponse = {
  message: string
}

export const guestCartApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: builder => ({
    getGuestCart: builder.query<Cart, void>({
      query: () => '/guest/cart',
      transformResponse: (response: ApiSuccessResponse<Cart>) => response.data,
      providesTags: ['Cart'],
    }),
    createGuestCart: builder.mutation<Cart, UpsertCartItemRequest>({
      query: body => ({
        url: '/guest/cart',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiSuccessResponse<Cart>) => response.data,
      invalidatesTags: ['Cart'],
    }),
    replaceGuestCartItem: builder.mutation<Cart, UpsertCartItemRequest>({
      query: body => ({
        url: '/guest/cart/item',
        method: 'PUT',
        body,
      }),
      transformResponse: (response: ApiSuccessResponse<Cart>) => response.data,
      invalidatesTags: ['Cart'],
    }),
    deleteGuestCart: builder.mutation<MessageResponse, void>({
      query: () => ({
        url: '/guest/cart',
        method: 'DELETE',
      }),
      transformResponse: (response: ApiSuccessResponse<MessageResponse>) =>
        response.data,
      invalidatesTags: ['Cart'],
    }),
  }),
})

export const {
  useGetGuestCartQuery,
  useCreateGuestCartMutation,
  useReplaceGuestCartItemMutation,
  useDeleteGuestCartMutation,
} = guestCartApi
