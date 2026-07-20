export type CustomerProfile = {
  id: number
  email: string
  first_name: string
  last_name: string
  avatar_url: string | null
  phone: string | null
  locale: string
  currency: string
  role: 'customer' | 'manager' | 'admin'
  is_active: boolean
  email_verified: boolean
  created_at: string
  updated_at: string
}

export type UserSession = {
  id: number
  ip_address: string
  user_agent: string
  expires_at: string
  created_at: string
}

export type UpdateProfileRequest = {
  first_name?: string
  last_name?: string
  phone?: string | null
  locale?: string
  avatar?: File | null
}

export type ChangePasswordRequest = {
  current_password: string
  new_password: string
}
