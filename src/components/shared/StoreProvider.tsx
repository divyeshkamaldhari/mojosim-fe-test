'use client'

import {
  COOKIE_ACCESS_TOKEN,
  STORAGE_USER,
  hydrateAuthState,
} from '@/store/slices/authSlice'
import type { AuthUser } from '@/types/auth'
import Cookies from 'js-cookie'
import { useEffect } from 'react'
import { Provider, useDispatch } from 'react-redux'
import { store } from '@/store'

function isStoredUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== 'object') {
    return false
  }

  const candidate = value as Record<string, unknown>

  return (
    typeof candidate.id === 'number' &&
    typeof candidate.email === 'string' &&
    typeof candidate.first_name === 'string' &&
    typeof candidate.last_name === 'string' &&
    typeof candidate.role === 'string' &&
    typeof candidate.locale === 'string' &&
    typeof candidate.currency === 'string' &&
    (candidate.avatar_url === null || typeof candidate.avatar_url === 'string')
  )
}

function AuthStateBootstrap() {
  const dispatch = useDispatch()

  useEffect(() => {
    const accessToken = Cookies.get(COOKIE_ACCESS_TOKEN) || null
    const userStr = globalThis.localStorage.getItem(STORAGE_USER)
    let user: AuthUser | null = null

    if (userStr) {
      try {
        const parsed = JSON.parse(userStr) as unknown

        if (isStoredUser(parsed)) {
          user = parsed
        } else {
          globalThis.localStorage.removeItem(STORAGE_USER)
        }
      } catch {
        globalThis.localStorage.removeItem(STORAGE_USER)
      }
    }

    dispatch(
      hydrateAuthState({
        user,
        access_token: accessToken,
      })
    )
  }, [dispatch])

  return null
}

export function StoreProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <Provider store={store}>
      <AuthStateBootstrap />
      {children}
    </Provider>
  )
}
