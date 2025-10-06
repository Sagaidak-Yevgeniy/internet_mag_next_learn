'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Header } from '@/components/Header'
import { useAuth } from '@/components/AuthProvider'
import { formatPrice } from '@/lib/utils'
import { Package, Clock, Truck, CheckCircle, XCircle } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface OrderItem {
  id: string
  quantity: number
  product: {
    id: string
    name: string
    image?: string
  }
}

interface Order {
  id: string
  status: string
  total: number
  createdAt: string
  orderItems: OrderItem[]
}

const statusLabels = {
  PENDING: 'Ожидает',
  PROCESSING: 'Обрабатывается',
  SHIPPED: 'Отправлен',
  DELIVERED: 'Доставлен',
  CANCELLED: 'Отменен'
}

const statusIcons = {
  PENDING: Clock,
  PROCESSING: Package,
  SHIPPED: Truck,
  DELIVERED: CheckCircle,
  CANCELLED: XCircle
}

const statusColors = {
  PENDING: 'text-yellow-600 bg-yellow-100',
  PROCESSING: 'text-blue-600 bg-blue-100',
  SHIPPED: 'text-blue-600 bg-blue-100',
  DELIVERED: 'text-green-600 bg-green-100',
  CANCELLED: 'text-red-600 bg-red-100'
}

export default function OrdersPage() {
  const { user } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  // Перенаправляем неавторизованных пользователей
  useEffect(() => {
    if (!user) {
      router.push('/login')
    }
  }, [user, router])

  // Загрузка заказов
  useEffect(() => {
    if (user) {
      fetchOrders()
    }
  }, [user])

  // Проверка на новый заказ
  useEffect(() => {
    const newOrder = searchParams.get('new')
    if (newOrder === 'true') {
      toast.success('Заказ успешно создан!')
      // Убираем параметр из URL
      router.replace('/orders')
    }
  }, [searchParams, router])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/orders')
      
      if (response.ok) {
        const data = await response.json()
        setOrders(data.orders)
      } else {
        toast.error('Ошибка загрузки заказов')
      }
    } catch (error) {
      console.error('Ошибка загрузки заказов:', error)
      toast.error('Ошибка загрузки заказов')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Мои заказы
          </h1>
          <p className="text-gray-600">
            История ваших заказов
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-12">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              У вас пока нет заказов
            </h3>
            <p className="text-gray-600 mb-6">
              Начните покупки, чтобы увидеть здесь свои заказы
            </p>
            <Link href="/" className="btn btn-primary">
              Перейти к покупкам
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const StatusIcon = statusIcons[order.status as keyof typeof statusIcons]
              const totalItems = order.orderItems.reduce((sum, item) => sum + item.quantity, 0)
              
              return (
                <div key={order.id} className="card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <StatusIcon className="h-5 w-5 text-gray-600" />
                        <span className="text-sm font-medium text-gray-900">
                          Заказ #{order.id.slice(-8)}
                        </span>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[order.status as keyof typeof statusColors]}`}>
                        {statusLabels[order.status as keyof typeof statusLabels]}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-gray-900">
                        {formatPrice(order.total)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString('ru-RU')}
                      </p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-sm text-gray-600">
                      {totalItems} товар{totalItems === 1 ? '' : totalItems < 5 ? 'а' : 'ов'} на сумму {formatPrice(order.total)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex space-x-2">
                      {order.orderItems.slice(0, 3).map((item) => (
                        <div key={item.id} className="flex-shrink-0 h-10 w-10">
                          {item.product.image ? (
                            <img
                              className="h-10 w-10 rounded-lg object-cover"
                              src={item.product.image}
                              alt={item.product.name}
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-lg bg-gray-200 flex items-center justify-center">
                              <span className="text-gray-400 text-xs">Нет фото</span>
                            </div>
                          )}
                        </div>
                      ))}
                      {order.orderItems.length > 3 && (
                        <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-600 text-xs font-medium">
                            +{order.orderItems.length - 3}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <Link
                      href={`/orders/${order.id}`}
                      className="btn btn-outline"
                    >
                      Подробнее
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
