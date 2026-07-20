export type ApiError = {
  code: string
  message: string
}

export type ApiSuccessResponse<T> = {
  success: true
  data: T
}

export type ApiPaginatedMeta = {
  page: number
  limit: number
  total: number
}

export type ApiPaginatedResponse<T> = {
  success: true
  data: T[]
  meta: ApiPaginatedMeta
}

export type ApiErrorResponse = {
  success: false
  error: ApiError
}
