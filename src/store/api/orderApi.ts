import { baseApi } from './baseApi'
import type { ApiPaginatedResponse, ApiSuccessResponse } from '@/types/api'
import type {
  CreateOrderRequest,
  Order,
  OrderDetail,
  OrderPaymentSession,
  OrderStatusDetails,
  OrdersListMeta,
  OrdersQuery,
} from '@/types/order'

type OrdersListResponse = {
  items: Order[]
  meta: OrdersListMeta
}

export const orderApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: builder => ({
    createOrder: builder.mutation<OrderPaymentSession, CreateOrderRequest>({
      query: body => ({
        url: '/orders',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiSuccessResponse<OrderPaymentSession>) =>
        response.data,
      invalidatesTags: ['Order'],
    }),
    getOrders: builder.query<OrdersListResponse, OrdersQuery | void>({
      query: params => ({
        url: '/orders',
        params: params ?? undefined,
      }),
      transformResponse: (response: ApiPaginatedResponse<Order>) => ({
        items: response.data,
        meta: response.meta as OrdersListMeta,
      }),
      providesTags: ['Order'],
    }),
    getOrderById: builder.query<OrderDetail, number>({
      query: orderId => `/orders/${orderId}`,
      transformResponse: (response: ApiSuccessResponse<OrderDetail>) =>
        response.data,
      providesTags: (_result, _error, orderId) => [
        { type: 'Order', id: orderId },
      ],
    }),
    getOrderStatus: builder.query<OrderStatusDetails, number>({
      query: orderId => `/orders/${orderId}/status`,
      transformResponse: (response: ApiSuccessResponse<OrderStatusDetails>) =>
        response.data,
      providesTags: (_result, _error, orderId) => [
        { type: 'Order', id: orderId },
      ],
    }),
    verifyOrderPayment: builder.mutation<OrderStatusDetails, number>({
      query: orderId => ({
        url: `/orders/${orderId}/verify-payment`,
        method: 'POST',
      }),
      transformResponse: (response: ApiSuccessResponse<OrderStatusDetails>) =>
        response.data,
      invalidatesTags: (_result, _error, orderId) => [
        { type: 'Order', id: orderId },
        'Order',
      ],
    }),
    refreshOrderPaymentIntent: builder.mutation<OrderPaymentSession, number>({
      query: orderId => ({
        url: `/orders/${orderId}/payment-intent`,
        method: 'POST',
      }),
      transformResponse: (response: ApiSuccessResponse<OrderPaymentSession>) =>
        response.data,
      async onQueryStarted(orderId, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          const patchOrdersList = (draft: OrdersListResponse) => {
            const index = draft.items.findIndex(item => item.id === orderId)
            if (index !== -1) {
              draft.items[index] = data.order
            }
          }
          dispatch(
            orderApi.util.updateQueryData(
              'getOrders',
              { page: 1, limit: 50 },
              patchOrdersList
            )
          )
          dispatch(
            orderApi.util.updateQueryData(
              'getOrders',
              undefined,
              patchOrdersList
            )
          )
          dispatch(
            orderApi.util.updateQueryData('getOrderById', orderId, draft => {
              Object.assign(draft, data.order)
            })
          )
        } catch {
          // keep invalidatesTags fallback on failure
        }
      },
      invalidatesTags: (_result, _error, orderId) => [
        { type: 'Order', id: orderId },
        'Order',
      ],
    }),
  }),
})

export const {
  useCreateOrderMutation,
  useGetOrdersQuery,
  useGetOrderByIdQuery,
  useGetOrderStatusQuery,
  useVerifyOrderPaymentMutation,
  useRefreshOrderPaymentIntentMutation,
  useLazyGetOrderStatusQuery,
} = orderApi
