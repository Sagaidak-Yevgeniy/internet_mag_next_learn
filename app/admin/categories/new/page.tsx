'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Header } from '@/components/Header'
import { useAuth } from '@/components/AuthProvider'
import { ArrowLeft, Save, X } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function NewCategoryPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [saving, setSaving] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    description: ''
  })

  // Перенаправляем неавторизованных пользователей или не-админов
  if (!loading && (!user || user.role !== 'ADMIN')) {
    router.push('/')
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
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          description: formData.description.trim() || null
        })
      })

      if (response.ok) {
        toast.success('Категория успешно создана')
        router.push('/admin/categories')
      } else {
        const data = await response.json()
        toast.error(data.error || 'Ошибка создания категории')
      }
    } catch (error) {
      console.error('Ошибка создания категории:', error)
      toast.error('Ошибка создания категории')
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
              Создать категорию
            </h1>
            <p className="text-gray-600">
              Добавьте новую категорию товаров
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
                    Создание...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Создать категорию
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
