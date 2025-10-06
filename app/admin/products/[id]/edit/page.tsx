'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Header } from '@/components/Header'
import { useAuth } from '@/components/AuthProvider'
import { FileUpload } from '@/components/FileUpload'
import { ArrowLeft, Save, X } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface Product {
  id: string
  name: string
  description: string
  price: number
  image?: string
  stock: number
  categoryId: string
  category: {
    id: string
    name: string
  }
}

interface Category {
  id: string
  name: string
}

export default function EditProductPage() {
  const { user, loading } = useAuth()
  const params = useParams()
  const router = useRouter()
  const productId = params.id as string

  const [product, setProduct] = useState<Product | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [loadingProduct, setLoadingProduct] = useState(true)
  const [saving, setSaving] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    stock: '',
    categoryId: ''
  })

  // Перенаправляем неавторизованных пользователей или не-админов
  useEffect(() => {
    if (!loading && (!user || user.role !== 'ADMIN')) {
      router.push('/')
    }
  }, [user, loading, router])

  // Загрузка товара и категорий
  useEffect(() => {
    if (user?.role === 'ADMIN') {
      fetchProduct()
      fetchCategories()
    }
  }, [user, productId])

  const fetchProduct = async () => {
    try {
      setLoadingProduct(true)
      const response = await fetch(`/api/products/${productId}`)
      
      if (response.ok) {
        const data = await response.json()
        setProduct(data.product)
        setFormData({
          name: data.product.name,
          description: data.product.description,
          price: data.product.price.toString(),
          image: data.product.image || '',
          stock: data.product.stock.toString(),
          categoryId: data.product.categoryId
        })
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

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/products')
      if (response.ok) {
        const data = await response.json()
        setCategories(data.categories)
      }
    } catch (error) {
      console.error('Ошибка загрузки категорий:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (saving) return

    // Валидация
    if (!formData.name.trim()) {
      toast.error('Название товара обязательно')
      return
    }
    if (!formData.description.trim()) {
      toast.error('Описание товара обязательно')
      return
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      toast.error('Цена должна быть больше 0')
      return
    }
    if (!formData.stock || parseInt(formData.stock) < 0) {
      toast.error('Количество не может быть отрицательным')
      return
    }
    if (!formData.categoryId) {
      toast.error('Выберите категорию')
      return
    }

    try {
      setSaving(true)
      const response = await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          description: formData.description.trim(),
          price: parseFloat(formData.price),
          image: formData.image.trim() || null,
          stock: parseInt(formData.stock),
          categoryId: formData.categoryId
        })
      })

      if (response.ok) {
        toast.success('Товар успешно обновлен')
        router.push('/admin/products')
      } else {
        const data = await response.json()
        toast.error(data.error || 'Ошибка обновления товара')
      }
    } catch (error) {
      console.error('Ошибка обновления товара:', error)
      toast.error('Ошибка обновления товара')
    } finally {
      setSaving(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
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
        <div className="flex items-center mb-8">
          <Link
            href="/admin/products"
            className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Назад
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Редактировать товар
            </h1>
            <p className="text-gray-600">
              Измените информацию о товаре
            </p>
          </div>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6 p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Название товара */}
              <div className="md:col-span-2">
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Название товара *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="input"
                  placeholder="Введите название товара"
                  required
                />
              </div>

              {/* Описание */}
              <div className="md:col-span-2">
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Описание *
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                  className="input"
                  placeholder="Введите описание товара"
                  required
                />
              </div>

              {/* Цена */}
              <div>
                <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
                  Цена (₸) *
                </label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  step="0.01"
                  min="0"
                  className="input"
                  placeholder="0.00"
                  required
                />
              </div>

              {/* Количество */}
              <div>
                <label htmlFor="stock" className="block text-sm font-medium text-gray-700 mb-2">
                  Количество *
                </label>
                <input
                  type="number"
                  id="stock"
                  name="stock"
                  value={formData.stock}
                  onChange={handleInputChange}
                  min="0"
                  className="input"
                  placeholder="0"
                  required
                />
              </div>

              {/* Категория */}
              <div>
                <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700 mb-2">
                  Категория *
                </label>
                <select
                  id="categoryId"
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleInputChange}
                  className="input"
                  required
                >
                  <option value="">Выберите категорию</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Изображение */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Изображение товара
                </label>
      <FileUpload
        value={formData.image}
        onChange={(url) => setFormData(prev => ({ ...prev, image: url }))}
      />
      {!formData.image && (
        <>
          <p className="text-xs text-gray-500 mt-1">
            Или введите URL изображения:
          </p>
          <input
            type="url"
            id="image"
            name="image"
            value={formData.image}
            onChange={handleInputChange}
            className="input mt-1"
            placeholder="https://example.com/image.jpg"
          />
        </>
      )}
              </div>
            </div>

            {/* Превью изображения */}
            {formData.image && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Превью изображения
                </label>
                <div className="border border-gray-300 rounded-lg p-4">
                  <img
                    src={formData.image}
                    alt="Превью"
                    className="max-w-xs max-h-48 object-cover rounded-lg mx-auto"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                </div>
              </div>
            )}

            {/* Кнопки */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <Link
                href="/admin/products"
                className="btn btn-secondary flex items-center"
              >
                <X className="h-4 w-4 mr-2" />
                Отмена
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary flex items-center"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Сохранение...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Сохранить изменения
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
