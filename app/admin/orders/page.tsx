'use client'

import { useState, useEffect } from 'react'
import { Header } from '@/components/Header'
import { useAuth } from '@/components/AuthProvider'
import { formatPrice } from '@/lib/utils'
import { Eye, Package, Truck, CheckCircle, XCircle, Edit } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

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
  orderItems: {
    id: string
    quantity: number
    price: number
    product: {
      id: string
      name: string
    }
  }[]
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

export default function AdminOrdersPage() {
  const { user, loading } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loadingOrders, setLoadingOrders] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>('')

  // Перенаправляем неавторизованных пользователей или не-админов
  useEffect(() => {
    if (!loading && (!user || user.role !== 'ADMIN')) {
      window.location.href = '/'
    }
  }, [user, loading])

  // Загрузка заказов
  const fetchOrders = async () => {
    try {
      setLoadingOrders(true)
      const params = new URLSearchParams()
      if (statusFilter) {
        params.append('status', statusFilter)
      }
      
      const response = await fetch(`/api/admin/orders?${params}`)
      
      if (response.ok) {
        const data = await response.json()
        setOrders(data.orders)
      }
    } catch (error) {
      console.error('Ошибка загрузки заказов:', error)
      toast.error('Ошибка загрузки заказов')
    } finally {
      setLoadingOrders(false)
    }
  }

  // Обновление статуса заказа
  const updateOrderStatus = async (orderId: string, newStatus: string) => {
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
        fetchOrders() // Обновляем список
      } else {
        const data = await response.json()
        toast.error(data.error || 'Ошибка обновления статуса')
      }
    } catch (error) {
      console.error('Ошибка обновления статуса:', error)
      toast.error('Ошибка обновления статуса')
    }
  }


  useEffect(() => {
    if (user?.role === 'ADMIN') {
      fetchOrders()
    }
  }, [user, statusFilter])

  if (loading || loadingOrders) {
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Управление заказами
            </h1>
            <p className="text-gray-600">
              Просматривайте и обрабатывайте заказы клиентов
            </p>
          </div>
        </div>

        {/* Фильтр по статусу */}
        <div className="mb-6">
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-gray-700">Фильтр по статусу:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Все заказы</option>
              <option value="PENDING">Ожидает</option>
              <option value="PROCESSING">Обрабатывается</option>
              <option value="SHIPPED">Отправлен</option>
              <option value="DELIVERED">Доставлен</option>
              <option value="CANCELLED">Отменен</option>
            </select>
          </div>
        </div>

        {/* Таблица заказов */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Заказ
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Клиент
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Статус
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Сумма
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Дата
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Действия
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        #{order.id.slice(-8)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {order.orderItems.length} товар(ов)
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {order.customerName || order.user.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {order.customerEmail || order.user.email}
                      </div>
                      {order.customerPhone && (
                        <div className="text-xs text-gray-400">
                          {order.customerPhone}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className={`text-sm font-medium rounded-md px-2 py-1 border-0 ${
                          order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                          order.status === 'PROCESSING' ? 'bg-blue-100 text-blue-800' :
                          order.status === 'SHIPPED' ? 'bg-blue-100 text-blue-800' :
                          order.status === 'DELIVERED' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}
                      >
                        <option value="PENDING">Ожидает</option>
                        <option value="PROCESSING">Обрабатывается</option>
                        <option value="SHIPPED">Отправлен</option>
                        <option value="DELIVERED">Доставлен</option>
                        <option value="CANCELLED">Отменен</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatPrice(order.total)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString('ru-RU')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="text-primary-600 hover:text-primary-900 p-1"
                          title="Просмотр"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        
                        {/* Кнопки изменения статуса */}
                        {order.status === 'PENDING' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'PROCESSING')}
                            className="text-blue-600 hover:text-blue-900 p-1"
                            title="В обработку"
                          >
                            <Package className="h-4 w-4" />
                          </button>
                        )}
                        
                        {order.status === 'PROCESSING' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'SHIPPED')}
                            className="text-yellow-600 hover:text-yellow-900 p-1"
                            title="Отправить"
                          >
                            <Truck className="h-4 w-4" />
                          </button>
                        )}
                        
                        {order.status === 'SHIPPED' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'DELIVERED')}
                            className="text-green-600 hover:text-green-900 p-1"
                            title="Доставлен"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                        )}
                        
                        {(order.status === 'PENDING' || order.status === 'PROCESSING') && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'CANCELLED')}
                            className="text-red-600 hover:text-red-900 p-1"
                            title="Отменить"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {orders.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">Заказы не найдены</p>
          </div>
        )}
      </div>
    </div>
  )
}
