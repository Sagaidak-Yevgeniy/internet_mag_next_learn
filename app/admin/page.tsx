'use client'

import { Header } from '@/components/Header'
import { useAuth } from '@/components/AuthProvider'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Package, Users, ShoppingCart, BarChart3 } from 'lucide-react'
import { formatPrice } from '@/lib/utils'

interface Stats {
  products: number
  users: number
  orders: number
  revenue: number
}

export default function AdminPage() {
  const { user, loading } = useAuth()
  const [stats, setStats] = useState<Stats>({
    products: 0,
    users: 0,
    orders: 0,
    revenue: 0
  })
  const [loadingStats, setLoadingStats] = useState(true)

  // Перенаправляем неавторизованных пользователей или не-админов
  useEffect(() => {
    if (!loading && (!user || user.role !== 'ADMIN')) {
      window.location.href = '/'
    }
  }, [user, loading])

  // Загрузка статистики
  useEffect(() => {
    if (user?.role === 'ADMIN') {
      fetchStats()
    }
  }, [user])

  const fetchStats = async () => {
    try {
      setLoadingStats(true)
      const response = await fetch('/api/admin/stats')
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error('Ошибка загрузки статистики:', error)
    } finally {
      setLoadingStats(false)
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

  if (!user || user.role !== 'ADMIN') {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Админ панель
          </h1>
          <p className="text-gray-600">
            Управление интернет-магазином
          </p>
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-2 bg-primary-100 rounded-lg">
                <Package className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Товары</p>
                <p className="text-2xl font-bold text-gray-900">
                  {loadingStats ? '...' : stats.products}
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Пользователи</p>
                <p className="text-2xl font-bold text-gray-900">
                  {loadingStats ? '...' : stats.users}
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <ShoppingCart className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Заказы</p>
                <p className="text-2xl font-bold text-gray-900">
                  {loadingStats ? '...' : stats.orders}
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <BarChart3 className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Выручка</p>
                <p className="text-2xl font-bold text-gray-900">
                  {loadingStats ? '...' : formatPrice(stats.revenue)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Быстрые действия */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link
            href="/admin/products"
            className="card p-6 hover:shadow-lg transition-shadow duration-200"
          >
            <div className="flex items-center mb-4">
              <Package className="h-8 w-8 text-primary-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">
                Управление товарами
              </h3>
            </div>
            <p className="text-gray-600">
              Добавляйте, редактируйте и удаляйте товары в каталоге
            </p>
          </Link>

          <Link
            href="/admin/categories"
            className="card p-6 hover:shadow-lg transition-shadow duration-200"
          >
            <div className="flex items-center mb-4">
              <BarChart3 className="h-8 w-8 text-green-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">
                Управление категориями
              </h3>
            </div>
            <p className="text-gray-600">
              Создавайте и управляйте категориями товаров
            </p>
          </Link>

          <Link
            href="/admin/orders"
            className="card p-6 hover:shadow-lg transition-shadow duration-200"
          >
            <div className="flex items-center mb-4">
              <ShoppingCart className="h-8 w-8 text-yellow-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">
                Управление заказами
              </h3>
            </div>
            <p className="text-gray-600">
              Просматривайте и обрабатывайте заказы клиентов
            </p>
          </Link>

          <Link
            href="/admin/users"
            className="card p-6 hover:shadow-lg transition-shadow duration-200"
          >
            <div className="flex items-center mb-4">
              <Users className="h-8 w-8 text-purple-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">
                Управление пользователями
              </h3>
            </div>
            <p className="text-gray-600">
              Просматривайте и управляйте пользователями системы
            </p>
          </Link>
        </div>
      </div>
    </div>
  )
}
