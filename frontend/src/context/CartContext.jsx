import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cart, setCart] = useState(null)

  const refresh = useCallback(async () => {
    try {
      setCart(await api.cart())
    } catch {
      // A user who has never added anything has no cart yet.
      setCart(null)
    }
  }, [])

  useEffect(() => {
    if (user) void refresh()
    else setCart(null)
  }, [user, refresh])

  const add = useCallback(async (productId, quantity) => {
    setCart(await api.addToCart(productId, quantity))
  }, [])

  const update = useCallback(async (productId, quantity) => {
    setCart(await api.updateCartItem(productId, quantity))
  }, [])

  const remove = useCallback(async (productId) => {
    setCart(await api.removeFromCart(productId))
  }, [])

  const itemCount = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0

  const value = useMemo(
    () => ({ cart, itemCount, refresh, add, update, remove }),
    [cart, itemCount, refresh, add, update, remove],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
