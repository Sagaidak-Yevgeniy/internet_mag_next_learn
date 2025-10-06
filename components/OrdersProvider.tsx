'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useAuth } from '@/components/AuthProvider'

interface OrderItem {
  id: string
  quantity: number
  price: number
  product: {
    id: string
    name: string
  }
}

interface Order {
  id: string
  status: string
  total: number
  createdAt: string
  orderItems: OrderItem[]
}

interface OrdersContextType {
  orders: Order[]
  loading: boolean
  refreshOrders: () => Promise<void>
  addOrder: (order: Order) => void
}

const OrdersContext = createContext<OrdersContextType | undefined>(undefined)

export function OrdersProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)

  // Загрузка заказов пользователя
  const fetchOrders = async () => {
    if (!user) {
      setOrders([])
      return
    }

    try {
      console.log('OrdersProvider - fetchOrders called')
      setLoading(true)
      const response = await fetch('/api/orders')
      if (response.ok) {
        const data = await response.json()
        console.log('OrdersProvider - Orders data received:', data.orders)
        setOrders(data.orders)
      } else {
        console.log('OrdersProvider - Failed to fetch orders, status:', response.status)
        setOrders([])
      }
    } catch (error) {
      console.error('OrdersProvider - Ошибка загрузки заказов:', error)
      setOrders([])
    } finally {
      setLoading(false)
    }
  }

  // Принудительное обновление заказов
  const refreshOrders = async () => {
    await fetchOrders()
  }

  // Добавление нового заказа (для мгновенного обновления счетчика)
  const addOrder = (order: Order) => {
    setOrders(prev => [order, ...prev])
  }

  // Загружаем заказы при изменении пользователя
  useEffect(() => {
    console.log('OrdersProvider - useEffect triggered, user:', user)
    if (user) {
      console.log('OrdersProvider - User exists, fetching orders')
      fetchOrders()
    } else {
      console.log('OrdersProvider - No user, clearing orders')
      setOrders([])
    }
  }, [user])

  const value: OrdersContextType = {
    orders,
    loading,
    refreshOrders,
    addOrder,
  }

  return (
    <OrdersContext.Provider value={value}>
      {children}
    </OrdersContext.Provider>
  )
}

export function useOrders() {
  const context = useContext(OrdersContext)
  if (context === undefined) {
    throw new Error('useOrders must be used within an OrdersProvider')
  }
  return context
}
