'use client'

import { Header } from '@/components/Header'
import { CartItemCard } from '@/components/CartItemCard'
import { useCart } from '@/components/CartProvider'
import { useAuth } from '@/components/AuthProvider'
import { formatPrice } from '@/lib/utils'
import { ShoppingBag } from 'lucide-react'
import Link from 'next/link'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function CartPage() {
  console.log('Cart - Component rendered')
  
  const { user } = useAuth()
  const router = useRouter()
  const { 
    cartItems, 
    loading, 
    updateQuantity, 
    removeFromCart, 
    getTotalPrice, 
    getTotalItems 
  } = useCart()
  
  console.log('Cart - User:', user)
  console.log('Cart - Cart items:', cartItems)
  console.log('Cart - Loading:', loading)
  console.log('Cart - Router object:', router)
  console.log('Cart - Router.push function:', typeof router.push)

  // Перенаправляем неавторизованных пользователей
  useEffect(() => {
    if (!user && !loading) {
      router.push('/login')
    }
  }, [user, loading, router])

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

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center py-12">
            <ShoppingBag className="h-24 w-24 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Ваша корзина пуста
            </h2>
            <p className="text-gray-600 mb-8">
              Добавьте товары в корзину, чтобы продолжить покупки
            </p>
            <Link
              href="/"
              className="btn btn-primary"
            >
              Перейти к покупкам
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
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Корзина ({getTotalItems()} товаров)
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Список товаров */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <CartItemCard key={item.id} item={item} />
            ))}
          </div>

          {/* Итоговая информация */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-4">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Итого
              </h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Товары ({getTotalItems()}):</span>
                  <span className="font-medium">{formatPrice(getTotalPrice())}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Доставка:</span>
                  <span className="font-medium text-green-600">Бесплатно</span>
                </div>
                
                <div className="border-t pt-3">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Итого:</span>
                    <span>{formatPrice(getTotalPrice())}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={(e) => {
                  console.log('Cart - Checkout button clicked')
                  console.log('Cart - Event:', e)
                  console.log('Cart - Router:', router)
                  e.preventDefault()
                  e.stopPropagation()
                  
                  // Попробуем несколько способов навигации
                  try {
                    console.log('Cart - Trying router.push')
                    router.push('/checkout')
                    console.log('Cart - Router.push called')
                  } catch (error) {
                    console.error('Cart - Router error:', error)
                    console.log('Cart - Trying window.location')
                    window.location.href = '/checkout'
                  }
                }}
                className="w-full btn btn-primary mb-4 text-center block"
                type="button"
              >
                Оформить заказ
              </button>
              
              
              <Link
                href="/"
                className="w-full btn btn-outline text-center block"
              >
                Продолжить покупки
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
