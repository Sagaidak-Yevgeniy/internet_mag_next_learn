'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Header } from '@/components/Header'
import { useAuth } from '@/components/AuthProvider'
import { ArrowLeft, Save, X } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface Category {
  id: string
  name: string
  description?: string
}

export default function EditCategoryPage() {
  const { user, loading } = useAuth()
  const params = useParams()
  const router = useRouter()
  const categoryId = params.id as string

  const [category, setCategory] = useState<Category | null>(null)
  const [loadingCategory, setLoadingCategory] = useState(true)
  const [saving, setSaving] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    description: ''
  })

  // Перенаправляем неавторизованных пользователей или не-админов
  useEffect(() => {
    if (!loading && (!user || user.role !== 'ADMIN')) {
      router.push('/')
    }
  }, [user, loading, router])

  // Загрузка категории
  useEffect(() => {
    if (user?.role === 'ADMIN') {
      fetchCategory()
    }
  }, [user, categoryId])

  const fetchCategory = async () => {
    try {
      setLoadingCategory(true)
      const response = await fetch(`/api/categories/${categoryId}`)
      
      if (response.ok) {
        const data = await response.json()
        setCategory(data.category)
        setFormData({
          name: data.category.name,
          description: data.category.description || ''
        })
      } else {
        toast.error('Категория не найдена')
        router.push('/admin/categories')
      }
    } catch (error) {
      console.error('Ошибка загрузки категории:', error)
      toast.error('Ошибка загрузки категории')
    } finally {
      setLoadingCategory(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (saving) return

    // Валидация
    if (!formData.name.trim()) {
      toast.error('Название категории обязательно')
      return
    }

    try {
      setSaving(true)
      const response = await fetch(`/api/categories/${categoryId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          description: formData.description.trim() || null
        })
      })

      if (response.ok) {
        toast.success('Категория успешно обновлена')
        router.push('/admin/categories')
      } else {
        const data = await response.json()
        toast.error(data.error || 'Ошибка обновления категории')
      }
    } catch (error) {
      console.error('Ошибка обновления категории:', error)
      toast.error('Ошибка обновления категории')
    } finally {
      setSaving(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  if (loading || loadingCategory) {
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

  if (!category) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Категория не найдена</h1>
            <Link href="/admin/categories" className="btn btn-primary">
              Вернуться к списку категорий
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
            href="/admin/categories"
            className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Назад
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Редактировать категорию
            </h1>
            <p className="text-gray-600">
              Измените информацию о категории
            </p>
          </div>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6 p-6">
            {/* Название категории */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Название категории *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="input"
                placeholder="Введите название категории"
                required
              />
            </div>

            {/* Описание */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Описание
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={4}
                className="input"
                placeholder="Введите описание категории (необязательно)"
              />
            </div>

            {/* Кнопки */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <Link
                href="/admin/categories"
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
