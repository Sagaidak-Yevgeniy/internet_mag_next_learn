'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '@/components/AuthProvider'

interface CartItem {
  id: string
  quantity: number
  product: {
    id: string
    name: string
    price: number
    image?: string
    stock: number
    category: {
      id: string
      name: string
    }
  }
}

interface CartContextType {
  cartItems: CartItem[]
  loading: boolean
  addToCart: (productId: string, quantity?: number) => Promise<void>
  removeFromCart: (cartItemId: string) => Promise<void>
  updateQuantity: (cartItemId: string, quantity: number) => Promise<void>
  clearCart: () => Promise<void>
  getTotalPrice: () => number
  getTotalItems: () => number
  refreshCart: () => Promise<void>
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(false)

  // Загрузка корзины
  const fetchCart = async () => {
    if (!user) {
      setCartItems([])
      return
    }

    try {
      console.log('CartProvider - fetchCart called')
      setLoading(true)
      const response = await fetch('/api/cart')
      if (response.ok) {
        const data = await response.json()
        console.log('CartProvider - Cart data received:', data.cartItems)
        setCartItems(data.cartItems)
      } else {
        console.log('CartProvider - Failed to fetch cart, status:', response.status)
        setCartItems([])
      }
    } catch (error) {
      console.error('CartProvider - Ошибка загрузки корзины:', error)
      setCartItems([])
    } finally {
      setLoading(false)
    }
  }

  // Добавление товара в корзину
  const addToCart = async (productId: string, quantity: number = 1) => {
    if (!user) {
      toast.error('Необходимо войти в систему')
      return
    }

    try {
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId, quantity }),
      })

      if (response.ok) {
        toast.success('Товар добавлен в корзину')
        fetchCart() // Обновляем корзину
      } else {
        const data = await response.json()
        toast.error(data.error || 'Ошибка добавления товара')
      }
    } catch (error) {
      console.error('Ошибка добавления товара:', error)
      toast.error('Произошла ошибка при добавлении товара')
    }
  }

  // Удаление товара из корзины
  const removeFromCart = async (cartItemId: string) => {
    try {
      const response = await fetch(`/api/cart/${cartItemId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        toast.success('Товар удален из корзины')
        fetchCart() // Обновляем корзину
      } else {
        const data = await response.json()
        toast.error(data.error || 'Ошибка удаления товара')
      }
    } catch (error) {
      console.error('Ошибка удаления товара:', error)
      toast.error('Произошла ошибка при удалении товара')
    }
  }

  // Обновление количества товара
  const updateQuantity = async (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId)
      return
    }

    try {
      const response = await fetch(`/api/cart/${cartItemId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ quantity }),
      })

      if (response.ok) {
        fetchCart() // Обновляем корзину
      } else {
        const data = await response.json()
        toast.error(data.error || 'Ошибка обновления количества')
      }
    } catch (error) {
      console.error('Ошибка обновления количества:', error)
      toast.error('Произошла ошибка при обновлении количества')
    }
  }

  // Очистка корзины
  const clearCart = async () => {
    try {
      const response = await fetch('/api/cart', {
        method: 'DELETE',
      })

      if (response.ok) {
        setCartItems([])
        toast.success('Корзина очищена')
      } else {
        const data = await response.json()
        toast.error(data.error || 'Ошибка очистки корзины')
      }
    } catch (error) {
      console.error('Ошибка очистки корзины:', error)
      toast.error('Произошла ошибка при очистке корзины')
    }
  }

  // Получение общей стоимости
  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + (item.product.price * item.quantity), 0)
  }

  // Получение общего количества товаров
  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0)
  }

  // Принудительное обновление корзины
  const refreshCart = async () => {
    await fetchCart()
  }

  // Загружаем корзину при изменении пользователя
  useEffect(() => {
    console.log('CartProvider - useEffect triggered, user:', user)
    if (user) {
      console.log('CartProvider - User exists, fetching cart')
      fetchCart()
    } else {
      console.log('CartProvider - No user, clearing cart')
      setCartItems([])
    }
  }, [user])

  const value: CartContextType = {
    cartItems,
    loading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalPrice,
    getTotalItems,
    refreshCart,
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
