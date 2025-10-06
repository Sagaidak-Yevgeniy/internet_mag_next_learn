'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Header } from '@/components/Header'
import { useAuth } from '@/components/AuthProvider'
import { useCart } from '@/components/CartProvider'
import { useOrders } from '@/components/OrdersProvider'
import { formatPrice } from '@/lib/utils'
import { ShoppingCart, CreditCard, MapPin, User } from 'lucide-react'
import toast from 'react-hot-toast'

interface CartItem {
  id: string
  quantity: number
  product: {
    id: string
    name: string
    price: number
    image?: string
  }
}

export default function CheckoutPage() {
  console.log('Checkout - Component rendered')
  
  const { user } = useAuth()
  const { cartItems, getTotalPrice, clearCart, loading: cartLoading } = useCart()
  const { addOrder } = useOrders()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  
  console.log('Checkout - User:', user)
  console.log('Checkout - Cart items:', cartItems)
  console.log('Checkout - Cart items length:', cartItems?.length)
  console.log('Checkout - Cart loading:', cartLoading)
  console.log('Checkout - Form loading:', loading)

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    paymentMethod: 'card'
  })

  // Перенаправляем неавторизованных пользователей
  useEffect(() => {
    if (!user) {
      router.push('/login')
    }
  }, [user, router])

  // Перенаправляем если корзина пуста
  useEffect(() => {
    if (user && (!cartItems || cartItems.length === 0)) {
      router.push('/cart')
    }
  }, [user, cartItems, router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    console.log('Checkout - Input changed:', name, value)
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    console.log('Checkout - handleSubmit called')
    e.preventDefault()
    e.stopPropagation()
    
    if (loading) {
      console.log('Checkout - Already loading, returning')
      return
    }

    // Валидация
    console.log('Checkout - Form data:', formData)
    if (!formData.name || !formData.email || !formData.phone || !formData.address) {
      console.log('Checkout - Validation failed, missing required fields')
      toast.error('Заполните все обязательные поля')
      return
    }

    // Валидация email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      toast.error('Введите корректный email адрес')
      return
    }

    // Валидация телефона
    const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/
    if (!phoneRegex.test(formData.phone)) {
      toast.error('Введите корректный номер телефона')
      return
    }

    // Проверка корзины
    console.log('Checkout - Cart items:', cartItems)
    if (!cartItems || cartItems.length === 0) {
      console.log('Checkout - Cart is empty')
      toast.error('Корзина пуста')
      router.push('/cart')
      return
    }

    try {
      setLoading(true)

      // Подготавливаем данные для заказа
      const orderItems = cartItems?.map(item => ({
        productId: item.product.id,
        quantity: item.quantity,
        price: item.product.price
      })) || []

      console.log('Checkout - orderItems:', orderItems)

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: orderItems
        })
      })

      console.log('Checkout - response status:', response.status)
      console.log('Checkout - response ok:', response.ok)

      if (response.ok) {
        const data = await response.json()
        console.log('Checkout - Order created successfully:', data)
        // Мгновенно добавляем заказ в глобальное состояние
        addOrder(data.order)
        // Очищаем корзину в локальном состоянии
        clearCart()
        toast.success('Заказ успешно оформлен!')
        router.push('/orders?new=true')
      } else {
        const error = await response.json()
        console.log('Checkout - Error response:', error)
        toast.error(error.error || 'Ошибка оформления заказа')
      }
    } catch (error) {
      console.error('Ошибка оформления заказа:', error)
      toast.error('Ошибка оформления заказа')
    } finally {
      setLoading(false)
    }
  }

  // Показываем загрузку если пользователь не авторизован или корзина загружается
  if (!user || cartLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    )
  }

  // Если корзина пуста после загрузки, перенаправляем в корзину
  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex justify-center items-center py-12">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Корзина пуста</h2>
            <p className="text-gray-600 mb-8">Добавьте товары в корзину для оформления заказа</p>
            <button
              onClick={() => router.push('/cart')}
              className="btn btn-primary"
            >
              Перейти в корзину
            </button>
          </div>
        </div>
      </div>
    )
  }

  const total = getTotalPrice()

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Оформление заказа
          </h1>
          <p className="text-gray-600">
            Заполните данные для доставки
          </p>
        </div>

        <form onSubmit={(e) => {
          console.log('Checkout - Form onSubmit triggered')
          handleSubmit(e)
        }} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Форма заказа */}
          <div className="space-y-6">
            {/* Контактная информация */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <User className="h-5 w-5 mr-2" />
                Контактная информация
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Имя *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="input"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                    Телефон *
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="input"
                    placeholder="+7 (999) 123-45-67"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Адрес доставки */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <MapPin className="h-5 w-5 mr-2" />
                Адрес доставки
              </h2>
              <div className="space-y-4">
                <div>
                  <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                    Адрес *
                  </label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="input"
                    placeholder="Улица, дом, квартира"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                      Город
                    </label>
                    <input
                      type="text"
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      className="input"
                      placeholder="Алматы"
                    />
                  </div>
                  <div>
                    <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700 mb-1">
                      Почтовый индекс
                    </label>
                    <input
                      type="text"
                      id="postalCode"
                      name="postalCode"
                      value={formData.postalCode}
                      onChange={handleInputChange}
                      className="input"
                      placeholder="050000"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Способ оплаты */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <CreditCard className="h-5 w-5 mr-2" />
                Способ оплаты
              </h2>
              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    checked={formData.paymentMethod === 'card'}
                    onChange={handleInputChange}
                    className="mr-3"
                  />
                  <span>Банковская карта</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash"
                    checked={formData.paymentMethod === 'cash'}
                    onChange={handleInputChange}
                    className="mr-3"
                  />
                  <span>Наличными при получении</span>
                </label>
              </div>
            </div>
          </div>

          {/* Итоги заказа */}
          <div className="space-y-6">
            {/* Товары в заказе */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <ShoppingCart className="h-5 w-5 mr-2" />
                Ваш заказ
              </h2>
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-center space-x-4">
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
                        {formatPrice(item.product.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Итоговая сумма */}
            <div className="card p-6">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Товары:</span>
                  <span className="text-sm text-gray-900">{formatPrice(total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Доставка:</span>
                  <span className="text-sm text-gray-900">Бесплатно</span>
                </div>
                <div className="border-t border-gray-200 pt-2">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-gray-900">Итого:</span>
                    <span className="text-lg font-bold text-gray-900">
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Кнопка оформления */}
            <button
              type="button"
              disabled={loading}
              className="w-full btn btn-primary flex items-center justify-center"
              onClick={(e) => {
                console.log('Checkout - Button clicked, loading:', loading)
                e.preventDefault()
                handleSubmit(e as any)
              }}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Оформление заказа...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4 mr-2" />
                  Оформить заказ
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
