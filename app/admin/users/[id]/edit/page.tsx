'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Header } from '@/components/Header'
import { useAuth } from '@/components/AuthProvider'
import { ArrowLeft, Save } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface User {
  id: string
  name: string
  email: string
  role: 'ADMIN' | 'CUSTOMER'
}

export default function EditUserPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const userId = params.id as string

  const [formData, setFormData] = useState<User>({
    id: '',
    name: '',
    email: '',
    role: 'CUSTOMER'
  })
  const [loadingUser, setLoadingUser] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [newPassword, setNewPassword] = useState('')

  useEffect(() => {
    if (!loading && (!user || user.role !== 'ADMIN')) {
      router.push('/')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user?.role === 'ADMIN' && userId) {
      fetchUser()
    }
  }, [user, userId])

  const fetchUser = async () => {
    try {
      setLoadingUser(true)
      const response = await fetch(`/api/admin/users/${userId}`)
      if (response.ok) {
        const data = await response.json()
        setFormData(data.user)
      } else {
        toast.error('Пользователь не найден')
        router.push('/admin/users')
      }
    } catch (error) {
      console.error('Ошибка загрузки пользователя:', error)
      toast.error('Ошибка загрузки пользователя')
    } finally {
      setLoadingUser(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const updateData: any = {
        name: formData.name,
        email: formData.email,
        role: formData.role
      }

      // Добавляем пароль только если он указан
      if (newPassword.trim()) {
        updateData.password = newPassword
      }

      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      })

      if (response.ok) {
        toast.success('Пользователь успешно обновлен!')
        router.push('/admin/users')
      } else {
        const data = await response.json()
        toast.error(data.error || 'Ошибка обновления пользователя')
      }
    } catch (error) {
      console.error('Ошибка обновления пользователя:', error)
      toast.error('Произошла ошибка при обновлении пользователя')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading || loadingUser || !user || user.role !== 'ADMIN') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <Link href="/admin/users" className="btn btn-outline flex items-center">
            <ArrowLeft className="h-4 w-4 mr-2" />
            К списку пользователей
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">
            Редактировать пользователя
          </h1>
        </div>

        <div className="card p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Имя *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="input"
                  placeholder="Иван Иванов"
                  required
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="input"
                  placeholder="user@example.com"
                  required
                />
              </div>

              <div>
                <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-2">
                  Новый пароль
                </label>
                <input
                  type="password"
                  id="newPassword"
                  name="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input"
                  placeholder="Оставьте пустым, чтобы не менять"
                  minLength={6}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Оставьте пустым, чтобы не менять пароль
                </p>
              </div>

              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
                  Роль *
                </label>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="input"
                  required
                >
                  <option value="CUSTOMER">Покупатель</option>
                  <option value="ADMIN">Администратор</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end space-x-4">
              <Link href="/admin/users" className="btn btn-outline">
                Отмена
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary flex items-center"
              >
                <Save className="h-4 w-4 mr-2" />
                {submitting ? 'Сохранение...' : 'Сохранить изменения'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
