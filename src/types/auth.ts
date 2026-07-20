export type AuthUser = {
  id: number
  email: string
  first_name: string
  last_name: string
  avatar_url: string | null
  role: 'customer' | 'manager' | 'admin'
  locale: string
  currency: string
}

export type LoginRequest = {
  email: string
  password: string
}

export type LoginResponseData = {
  access_token: string
  expires_in: number
  user: AuthUser
}

export type RefreshResponseData = {
  access_token: string
  expires_in: number
}

export type OtpRequest = {
  email: string
}

export type OtpVerifyRequest = {
  email: string
  code: string
  purpose?: 'login' | 'verification'
}
