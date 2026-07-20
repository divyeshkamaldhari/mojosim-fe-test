import { baseApi } from './baseApi'
import type { ApiSuccessResponse } from '@/types/api'
import type { Cart, UpsertCartItemRequest } from '@/types/cart'

type MessageResponse = {
  message: string
}

export const cartApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getCart: builder.query<Cart, void>({
      query: () => '/cart',
      transformResponse: (response: ApiSuccessResponse<Cart>) => response.data,
      providesTags: ['Cart'],
    }),
    createCart: builder.mutation<Cart, UpsertCartItemRequest>({
      query: body => ({
        url: '/cart',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiSuccessResponse<Cart>) => response.data,
      invalidatesTags: ['Cart'],
    }),
    replaceCartItem: builder.mutation<Cart, UpsertCartItemRequest>({
      query: body => ({
        url: '/cart/item',
        method: 'PUT',
        body,
      }),
      transformResponse: (response: ApiSuccessResponse<Cart>) => response.data,
      invalidatesTags: ['Cart'],
    }),
    deleteCart: builder.mutation<MessageResponse, void>({
      query: () => ({
        url: '/cart',
        method: 'DELETE',
      }),
      transformResponse: (response: ApiSuccessResponse<MessageResponse>) =>
        response.data,
      invalidatesTags: ['Cart'],
    }),
  }),
})

export const {
  useGetCartQuery,
  useCreateCartMutation,
  useReplaceCartItemMutation,
  useDeleteCartMutation,
} = cartApi
