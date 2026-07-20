import { useMemo } from 'react'
import { useSelector } from 'react-redux'

import {
  useGetCartQuery,
  useCreateCartMutation,
  useReplaceCartItemMutation,
  useDeleteCartMutation,
} from '@/store/api/cartApi'
import {
  useGetGuestCartQuery,
  useCreateGuestCartMutation,
  useReplaceGuestCartItemMutation,
  useDeleteGuestCartMutation,
} from '@/store/api/guestCartApi'
import {
  selectIsAuthenticated,
  selectIsAuthHydrated,
} from '@/store/slices/authSlice'
import type { Cart } from '@/types/cart'
import type { UpsertCartItemRequest } from '@/types/cart'

const emptyCart: Cart = {
  id: null,
  status: 'empty',
  expires_at: null,
  items: [],
  summary: {
    subtotal: '0.00',
    tax: '0.00',
    total: '0.00',
    currency: 'USD',
  },
}

export function useActiveCart() {
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const isAuthHydrated = useSelector(selectIsAuthHydrated)

  const authedQuery = useGetCartQuery(undefined, {
    skip: !isAuthHydrated || !isAuthenticated,
  })
  const guestQuery = useGetGuestCartQuery(undefined, {
    skip: !isAuthHydrated || isAuthenticated,
  })

  const [createAuthedCart, createAuthedState] = useCreateCartMutation()
  const [createGuestCart, createGuestState] = useCreateGuestCartMutation()
  const [replaceAuthedItem, replaceAuthedState] = useReplaceCartItemMutation()
  const [replaceGuestItem, replaceGuestState] =
    useReplaceGuestCartItemMutation()

  const [deleteAuthedCart, deleteAuthedState] = useDeleteCartMutation()
  const [deleteGuestCart, deleteGuestState] = useDeleteGuestCartMutation()

  const activeQuery = isAuthenticated ? authedQuery : guestQuery

  const cart = useMemo(() => {
    return activeQuery.data ?? emptyCart
  }, [activeQuery.data])

  const addOrReplaceCartItem = async (
    body: UpsertCartItemRequest
  ): Promise<Cart> => {
    if (isAuthenticated) {
      if (cart.id === null || cart.items.length === 0) {
        return createAuthedCart(body).unwrap()
      }
      return replaceAuthedItem(body).unwrap()
    }

    if (cart.id === null || cart.items.length === 0) {
      return createGuestCart(body).unwrap()
    }
    return replaceGuestItem(body).unwrap()
  }

  const deleteActiveCart = async (): Promise<void> => {
    if (isAuthenticated) {
      await deleteAuthedCart().unwrap()
      return
    }
    await deleteGuestCart().unwrap()
  }

  return {
    cart,
    isAuthenticated,
    isAuthHydrated,
    isLoading: !isAuthHydrated || activeQuery.isLoading,
    isFetching: activeQuery.isFetching,
    isError: activeQuery.isError,
    refetch: activeQuery.refetch,
    addOrReplaceCartItem,
    isAdding:
      createAuthedState.isLoading ||
      createGuestState.isLoading ||
      replaceAuthedState.isLoading ||
      replaceGuestState.isLoading,
    isDeleting: deleteAuthedState.isLoading || deleteGuestState.isLoading,
    deleteActiveCart,
  }
}
