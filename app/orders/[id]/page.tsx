'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Header } from '@/components/Header'
import { useAuth } from '@/components/AuthProvider'
import { formatPrice } from '@/lib/utils'
import { ArrowLeft, Package, CheckCircle, Clock, Truck } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface OrderItem {
  id: string
  quantity: number
  price: number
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
  CANCELLED: Package
}

const statusColors = {
  PENDING: 'text-yellow-600',
  PROCESSING: 'text-blue-600',
  SHIPPED: 'text-blue-600',
  DELIVERED: 'text-green-600',
  CANCELLED: 'text-red-600'
}

export default function OrderPage() {
  const { user } = useAuth()
  const params = useParams()
  const router = useRouter()
  const orderId = params.id as string

  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  // Перенаправляем неавторизованных пользователей
  useEffect(() => {
    if (!user) {
      router.push('/login')
    }
  }, [user, router])

  // Загрузка заказа
  useEffect(() => {
    if (user && orderId) {
      fetchOrder()
    }
  }, [user, orderId])

  const fetchOrder = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/orders/${orderId}`)
      
      if (response.ok) {
        const data = await response.json()
        setOrder(data.order)
      } else {
        toast.error('Заказ не найден')
        router.push('/orders')
      }
    } catch (error) {
      console.error('Ошибка загрузки заказа:', error)
      toast.error('Ошибка загрузки заказа')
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

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Заказ не найден</h1>
            <Link href="/orders" className="btn btn-primary">
              Вернуться к заказам
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const StatusIcon = statusIcons[order.status as keyof typeof statusIcons]

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center mb-8">
          <Link
            href="/orders"
            className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Назад к заказам
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Заказ #{order.id.slice(-8)}
            </h1>
            <p className="text-gray-600">
              Информация о заказе
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Информация о заказе */}
          <div className="lg:col-span-2 space-y-6">
            {/* Статус заказа */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Статус заказа</h2>
              <div className="flex items-center space-x-3">
                <StatusIcon className={`h-6 w-6 ${statusColors[order.status as keyof typeof statusColors]}`} />
                <span className={`text-lg font-medium ${statusColors[order.status as keyof typeof statusColors]}`}>
                  {statusLabels[order.status as keyof typeof statusLabels]}
                </span>
              </div>
            </div>

            {/* Товары в заказе */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Товары в заказе</h2>
              <div className="space-y-4">
                {order.orderItems.map((item) => (
                  <div key={item.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                    <div className="flex-shrink-0 h-16 w-16">
                      {item.product.image ? (
                        <img
                          className="h-16 w-16 rounded-lg object-cover"
                          src={item.product.image}
                          alt={item.product.name}
                        />
                      ) : (
                        <div className="h-16 w-16 rounded-lg bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-400 text-xs">Нет фото</span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-gray-900 truncate">
                        {item.product.name}
                      </h3>
                      <p className="text-sm text-gray-500">
                        Количество: {item.quantity}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatPrice(item.price)} за шт.
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Итоги заказа */}
          <div className="space-y-6">
            {/* Информация о заказе */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Информация о заказе</h2>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Номер заказа:</span>
                  <span className="text-sm text-gray-900 font-mono">#{order.id.slice(-8)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Дата заказа:</span>
                  <span className="text-sm text-gray-900">
                    {new Date(order.createdAt).toLocaleDateString('ru-RU')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Количество товаров:</span>
                  <span className="text-sm text-gray-900">
                    {order.orderItems.reduce((sum, item) => sum + item.quantity, 0)}
                  </span>
                </div>
              </div>
            </div>

            {/* Итоги заказа */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Итоги заказа</h2>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Товары:</span>
                  <span className="text-sm text-gray-900">{formatPrice(order.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Доставка:</span>
                  <span className="text-sm text-gray-900">Бесплатно</span>
                </div>
                <div className="border-t border-gray-200 pt-2">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-gray-900">Итого:</span>
                    <span className="text-lg font-bold text-gray-900">
                      {formatPrice(order.total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Действия */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Действия</h2>
              <div className="space-y-3">
                <Link
                  href="/products"
                  className="w-full btn btn-outline text-center block"
                >
                  Продолжить покупки
                </Link>
                <Link
                  href="/orders"
                  className="w-full btn btn-secondary text-center block"
                >
                  Все заказы
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
