import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import Cookies from 'js-cookie'
import type { AuthUser } from '@/types/auth'
import type { CustomerProfile } from '@/types/me'

interface AuthState {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  isHydrated: boolean
}

export const COOKIE_ACCESS_TOKEN = 'access_token'
export const COOKIE_REFRESH_TOKEN = 'refresh_token_customer'
export const STORAGE_USER = 'user'

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isHydrated: false,
}

const persistAccessToken = (accessToken: string): void => {
  Cookies.set(COOKIE_ACCESS_TOKEN, accessToken, {
    expires: 7,
    secure: true,
    sameSite: 'strict',
  })
}

const persistUser = (user: AuthUser): void => {
  localStorage.setItem(STORAGE_USER, JSON.stringify(user))
}

const isGetMeFulfilledAction = (
  action: unknown
): action is PayloadAction<CustomerProfile> => {
  const maybeAction = action as {
    type?: string
    meta?: {
      arg?: {
        endpointName?: string
      }
    }
  }

  return (
    maybeAction.type === 'baseApi/executeQuery/fulfilled' &&
    maybeAction.meta?.arg?.endpointName === 'getMe'
  )
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    hydrateAuthState: (
      state,
      action: PayloadAction<{
        user: AuthUser | null
        access_token: string | null
      }>
    ) => {
      state.user = action.payload.user
      state.token = action.payload.access_token
      state.isAuthenticated = Boolean(action.payload.access_token)
      state.isHydrated = true
    },
    setCredentials: (
      state,
      {
        payload: { user, access_token },
      }: PayloadAction<{ user: AuthUser; access_token: string }>
    ) => {
      state.user = user
      state.token = access_token
      state.isAuthenticated = true
      state.isHydrated = true

      persistAccessToken(access_token)
      persistUser(user)
    },
    setAccessToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload
      state.isAuthenticated = true
      state.isHydrated = true

      persistAccessToken(action.payload)
    },
    logout: state => {
      state.user = null
      state.token = null
      state.isAuthenticated = false
      state.isHydrated = true

      // Clear from storage
      Cookies.remove(COOKIE_ACCESS_TOKEN)
      Cookies.remove(COOKIE_REFRESH_TOKEN)
      localStorage.removeItem(STORAGE_USER)
    },
    updateUser: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload
      state.isHydrated = true
      persistUser(action.payload)
    },
  },
  extraReducers: builder => {
    builder.addMatcher(isGetMeFulfilledAction, (state, { payload }) => {
      // Sync Redux user with the latest profile from the API without importing meApi.
      const user: AuthUser = {
        id: payload.id,
        email: payload.email,
        first_name: payload.first_name,
        last_name: payload.last_name,
        avatar_url: payload.avatar_url,
        role: payload.role,
        locale: payload.locale,
        currency: payload.currency,
      }
      state.user = user
      persistUser(user)
    })
  },
})

export const {
  hydrateAuthState,
  setCredentials,
  setAccessToken,
  logout,
  updateUser,
} = authSlice.actions

export default authSlice.reducer

export const selectCurrentUser = (state: { auth: AuthState }) => state.auth.user
export const selectIsAuthenticated = (state: { auth: AuthState }) =>
  state.auth.isAuthenticated
export const selectIsAuthHydrated = (state: { auth: AuthState }) =>
  state.auth.isHydrated
export const selectCurrentToken = (state: { auth: AuthState }) =>
  state.auth.token
