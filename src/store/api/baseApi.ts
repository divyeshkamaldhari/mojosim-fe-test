import {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
  createApi,
  fetchBaseQuery,
} from '@reduxjs/toolkit/query/react'
import Cookies from 'js-cookie'
import { API_CONFIG } from '@/config/api.config'
import {
  COOKIE_ACCESS_TOKEN,
  logout,
  setAccessToken,
} from '@/store/slices/authSlice'
import type { ApiSuccessResponse } from '@/types/api'
import type { RefreshResponseData } from '@/types/auth'

type RootStateLike = {
  auth?: {
    token?: string | null
  }
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_CONFIG.BASE_URL,
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as RootStateLike
    const token = state.auth?.token ?? Cookies.get(COOKIE_ACCESS_TOKEN)

    if (token) {
      headers.set('authorization', `Bearer ${token}`)
    }

    headers.set('accept', 'application/json')
    return headers
  },
  timeout: API_CONFIG.TIMEOUT,
})

const getRequestUrl = (args: string | FetchArgs): string => {
  return typeof args === 'string' ? args : args.url
}

const shouldSkipRefresh = (args: string | FetchArgs): boolean => {
  return getRequestUrl(args).startsWith('/auth/')
}

const getAccessTokenFromRefreshResponse = (payload: unknown): string | null => {
  if (!payload || typeof payload !== 'object') {
    return null
  }

  const response = payload as ApiSuccessResponse<RefreshResponseData>
  const accessToken = response.data?.access_token

  return typeof accessToken === 'string' && accessToken.length > 0
    ? accessToken
    : null
}

let refreshPromise: Promise<boolean> | null = null

const baseQueryWithRefresh: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions)

  if (result.error?.status !== 401 || shouldSkipRefresh(args)) {
    return result
  }

  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshResult = await rawBaseQuery(
        {
          url: '/auth/refresh',
          method: 'POST',
        },
        api,
        extraOptions
      )

      const accessToken = getAccessTokenFromRefreshResponse(refreshResult.data)
      if (!accessToken) {
        api.dispatch(logout())
        return false
      }

      api.dispatch(setAccessToken(accessToken))
      return true
    })().finally(() => {
      refreshPromise = null
    })
  }

  const didRefreshSucceed = await refreshPromise
  if (!didRefreshSucceed) {
    return result
  }

  result = await rawBaseQuery(args, api, extraOptions)
  return result
}

export const baseApi = createApi({
  reducerPath: 'baseApi',
  baseQuery: baseQueryWithRefresh,
  tagTypes: [
    'User',
    'Plans',
    'Subscription',
    'Cart',
    'Order',
    'Profile',
    'Esim',
    'EsimUsage',
    'EsimRenewal',
    'Invoice',
    'Session',
    'Notification',
    'SupportTicket',
  ],
  endpoints: () => ({}),
})
