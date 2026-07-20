import { baseApi } from './baseApi'
import type { ApiSuccessResponse } from '@/types/api'
import type {
  LoginRequest,
  LoginResponseData,
  OtpRequest,
  OtpVerifyRequest,
  RefreshResponseData,
} from '@/types/auth'

type AuthMessageResponse = ApiSuccessResponse<{
  message: string
}>

export const authApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    login: builder.mutation<
      ApiSuccessResponse<LoginResponseData>,
      LoginRequest
    >({
      query: credentials => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    register: builder.mutation<
      AuthMessageResponse,
      {
        first_name: string
        last_name: string
        email: string
        password: string
        locale: string
        currency: string
        phone?: string | null
      }
    >({
      query: userData => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
    }),
    logout: builder.mutation<AuthMessageResponse, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
    }),
    refresh: builder.mutation<ApiSuccessResponse<RefreshResponseData>, void>({
      query: () => ({
        url: '/auth/refresh',
        method: 'POST',
      }),
    }),
    verifyEmail: builder.mutation<AuthMessageResponse, { token: string }>({
      query: data => ({
        url: '/auth/verify-email',
        method: 'POST',
        body: data,
      }),
    }),
    forgotPassword: builder.mutation<AuthMessageResponse, { email: string }>({
      query: data => ({
        url: '/auth/forgot-password',
        method: 'POST',
        body: data,
      }),
    }),
    resetPassword: builder.mutation<
      AuthMessageResponse,
      { token: string; password: string }
    >({
      query: data => ({
        url: '/auth/reset-password',
        method: 'POST',
        body: data,
      }),
    }),
    resendVerification: builder.mutation<
      AuthMessageResponse,
      { email: string }
    >({
      query: data => ({
        url: '/auth/resend-verification',
        method: 'POST',
        body: data,
      }),
    }),
    requestOtp: builder.mutation<AuthMessageResponse, OtpRequest>({
      query: data => ({
        url: '/auth/otp/request',
        method: 'POST',
        body: data,
      }),
    }),
    verifyOtp: builder.mutation<
      ApiSuccessResponse<LoginResponseData>,
      OtpVerifyRequest
    >({
      query: data => ({
        url: '/auth/otp/verify',
        method: 'POST',
        body: data,
      }),
    }),
  }),
})

export const {
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useRefreshMutation,
  useVerifyEmailMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useResendVerificationMutation,
  useRequestOtpMutation,
  useVerifyOtpMutation,
} = authApi
