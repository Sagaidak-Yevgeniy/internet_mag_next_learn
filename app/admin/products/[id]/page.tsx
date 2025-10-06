'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Header } from '@/components/Header'
import { useAuth } from '@/components/AuthProvider'
import { formatPrice } from '@/lib/utils'
import { ArrowLeft, Edit, Trash2, Package } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface Product {
  id: string
  name: string
  description: string
  price: number
  image?: string
  stock: number
  category: {
    id: string
    name: string
  }
  createdAt: string
  updatedAt: string
}

export default function AdminProductPage() {
  const { user, loading } = useAuth()
  const params = useParams()
  const router = useRouter()
  const productId = params.id as string

  const [product, setProduct] = useState<Product | null>(null)
  const [loadingProduct, setLoadingProduct] = useState(true)

  // Перенаправляем неавторизованных пользователей или не-админов
  useEffect(() => {
    if (!loading && (!user || user.role !== 'ADMIN')) {
      router.push('/')
    }
  }, [user, loading, router])

  // Загрузка товара
  useEffect(() => {
    if (user?.role === 'ADMIN') {
      fetchProduct()
    }
  }, [user, productId])

  const fetchProduct = async () => {
    try {
      setLoadingProduct(true)
      const response = await fetch(`/api/products/${productId}`)
      
      if (response.ok) {
        const data = await response.json()
        setProduct(data.product)
      } else {
        toast.error('Товар не найден')
        router.push('/admin/products')
      }
    } catch (error) {
      console.error('Ошибка загрузки товара:', error)
      toast.error('Ошибка загрузки товара')
    } finally {
      setLoadingProduct(false)
    }
  }

  // Удаление товара
  const deleteProduct = async () => {
    if (!confirm('Вы уверены, что хотите удалить этот товар?')) {
      return
    }

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        toast.success('Товар удален')
        router.push('/admin/products')
      } else {
        const data = await response.json()
        toast.error(data.error || 'Ошибка удаления товара')
      }
    } catch (error) {
      console.error('Ошибка удаления товара:', error)
      toast.error('Ошибка удаления товара')
    }
  }

  if (loading || loadingProduct) {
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

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Товар не найден</h1>
            <Link href="/admin/products" className="btn btn-primary">
              Вернуться к списку товаров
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
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <Link
              href="/admin/products"
              className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Назад
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {product.name}
              </h1>
              <p className="text-gray-600">
                Просмотр товара
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Link
              href={`/admin/products/${product.id}/edit`}
              className="btn btn-primary flex items-center"
            >
              <Edit className="h-4 w-4 mr-2" />
              Редактировать
            </Link>
            <button
              onClick={deleteProduct}
              className="btn btn-danger flex items-center"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Удалить
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Изображение товара */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Изображение</h2>
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-64 object-cover rounded-lg"
              />
            ) : (
              <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <Package className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">Нет изображения</p>
                </div>
              </div>
            )}
          </div>

          {/* Информация о товаре */}
          <div className="space-y-6">
            {/* Основная информация */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Основная информация</h2>
              <div className="space-y-4">
                <div>
                  <span className="text-sm font-medium text-gray-600">Название:</span>
                  <p className="text-sm text-gray-900">{product.name}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Категория:</span>
                  <p className="text-sm text-gray-900">{product.category.name}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Цена:</span>
                  <p className="text-lg font-bold text-gray-900">{formatPrice(product.price)}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Остаток на складе:</span>
                  <span className={`badge ${
                    product.stock > 10 
                      ? 'badge-success' 
                      : product.stock > 0 
                        ? 'badge-warning' 
                        : 'badge-danger'
                  }`}>
                    {product.stock}
                  </span>
                </div>
              </div>
            </div>

            {/* Описание */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Описание</h2>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">
                {product.description}
              </p>
            </div>

            {/* Метаданные */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Метаданные</h2>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">ID товара:</span>
                  <span className="text-sm text-gray-900 font-mono">{product.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Создан:</span>
                  <span className="text-sm text-gray-900">
                    {new Date(product.createdAt).toLocaleDateString('ru-RU')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Обновлен:</span>
                  <span className="text-sm text-gray-900">
                    {new Date(product.updatedAt).toLocaleDateString('ru-RU')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
