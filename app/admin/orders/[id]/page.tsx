'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Header } from '@/components/Header'
import { useAuth } from '@/components/AuthProvider'
import { formatPrice } from '@/lib/utils'
import { ArrowLeft, Package, Truck, CheckCircle, XCircle } from 'lucide-react'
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
  customerName?: string
  customerEmail?: string
  customerPhone?: string
  customerAddress?: string
  customerCity?: string
  customerPostalCode?: string
  user: {
    id: string
    name: string
    email: string
  }
  orderItems: OrderItem[]
}

const statusLabels = {
  PENDING: 'Ожидает',
  PROCESSING: 'Обрабатывается',
  SHIPPED: 'Отправлен',
  DELIVERED: 'Доставлен',
  CANCELLED: 'Отменен'
}

const statusColors = {
  PENDING: 'badge-warning',
  PROCESSING: 'badge-primary',
  SHIPPED: 'badge-primary',
  DELIVERED: 'badge-success',
  CANCELLED: 'badge-danger'
}

export default function AdminOrderPage() {
  const { user, loading } = useAuth()
  const params = useParams()
  const router = useRouter()
  const orderId = params.id as string

  const [order, setOrder] = useState<Order | null>(null)
  const [loadingOrder, setLoadingOrder] = useState(true)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  // Перенаправляем неавторизованных пользователей или не-админов
  useEffect(() => {
    if (!loading && (!user || user.role !== 'ADMIN')) {
      router.push('/')
    }
  }, [user, loading, router])

  // Загрузка заказа
  useEffect(() => {
    if (user?.role === 'ADMIN') {
      fetchOrder()
    }
  }, [user, orderId])

  const fetchOrder = async () => {
    try {
      setLoadingOrder(true)
      const response = await fetch(`/api/admin/orders/${orderId}`)
      
      if (response.ok) {
        const data = await response.json()
        setOrder(data.order)
      } else {
        toast.error('Заказ не найден')
        router.push('/admin/orders')
      }
    } catch (error) {
      console.error('Ошибка загрузки заказа:', error)
      toast.error('Ошибка загрузки заказа')
    } finally {
      setLoadingOrder(false)
    }
  }

  // Обновление статуса заказа
  const updateOrderStatus = async (newStatus: string) => {
    setUpdatingStatus(true)
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus })
      })

      if (response.ok) {
        toast.success('Статус заказа обновлен')
        fetchOrder() // Обновляем данные
      } else {
        const data = await response.json()
        toast.error(data.error || 'Ошибка обновления статуса')
      }
    } catch (error) {
      console.error('Ошибка обновления статуса:', error)
      toast.error('Ошибка обновления статуса')
    } finally {
      setUpdatingStatus(false)
    }
  }

  if (loading || loadingOrder) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    )
  }

  if (!user || user.role !== 'ADMIN') {
    return null
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Заказ не найден</h1>
            <Link href="/admin/orders" className="btn btn-primary">
              Вернуться к списку заказов
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center mb-8">
          <Link
            href="/admin/orders"
            className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Назад
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Заказ #{order.id.slice(-8)}
            </h1>
            <p className="text-gray-600">
              Детальная информация о заказе
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Информация о заказе */}
          <div className="lg:col-span-2 space-y-6">
            {/* Статус заказа */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Управление заказом</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Статус заказа
                  </label>
                  <select
                    value={order.status}
                    onChange={(e) => updateOrderStatus(e.target.value as Order['status'])}
                    disabled={updatingStatus}
                    className="w-full input"
                  >
                    <option value="PENDING">Ожидает</option>
                    <option value="PROCESSING">Обрабатывается</option>
                    <option value="SHIPPED">Отправлен</option>
                    <option value="DELIVERED">Доставлен</option>
                    <option value="CANCELLED">Отменен</option>
                  </select>
                </div>
                
                {updatingStatus && (
                  <div className="text-center text-gray-600">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-600 mx-auto mb-2"></div>
                    Обновление статуса...
                  </div>
                )}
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

          {/* Информация о клиенте и итоги */}
          <div className="space-y-6">
            {/* Информация о клиенте */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Информация о клиенте</h2>
              <div className="space-y-3">
                <div>
                  <span className="text-sm font-medium text-gray-600">Имя:</span>
                  <p className="text-sm text-gray-900">{order.customerName || order.user.name}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Email:</span>
                  <p className="text-sm text-gray-900">{order.customerEmail || order.user.email}</p>
                </div>
                {order.customerPhone && (
                  <div>
                    <span className="text-sm font-medium text-gray-600">Телефон:</span>
                    <p className="text-sm text-gray-900">{order.customerPhone}</p>
                  </div>
                )}
                {order.customerAddress && (
                  <div>
                    <span className="text-sm font-medium text-gray-600">Адрес:</span>
                    <p className="text-sm text-gray-900">{order.customerAddress}</p>
                  </div>
                )}
                {order.customerCity && (
                  <div>
                    <span className="text-sm font-medium text-gray-600">Город:</span>
                    <p className="text-sm text-gray-900">{order.customerCity}</p>
                  </div>
                )}
                {order.customerPostalCode && (
                  <div>
                    <span className="text-sm font-medium text-gray-600">Почтовый индекс:</span>
                    <p className="text-sm text-gray-900">{order.customerPostalCode}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Итоги заказа */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Итоги заказа</h2>
              <div className="space-y-2">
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
          </div>
        </div>
      </div>
    </div>
  )
}
