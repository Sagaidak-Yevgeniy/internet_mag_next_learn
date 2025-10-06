'use client'

import { useState } from 'react'
import { useCart } from '@/components/CartProvider'
import { formatPrice } from '@/lib/utils'
import { Plus, Minus, Trash2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface CartItem {
  id: string
  quantity: number
  product: {
    id: string
    name: string
    price: number
    image?: string
    stock: number
    category: {
      id: string
      name: string
    }
  }
}

interface CartItemCardProps {
  item: CartItem
}

export function CartItemCard({ item }: CartItemCardProps) {
  const { updateQuantity, removeFromCart } = useCart()
  const [isUpdating, setIsUpdating] = useState(false)

  const handleQuantityChange = async (newQuantity: number) => {
    if (newQuantity < 1 || newQuantity > item.product.stock) return

    setIsUpdating(true)
    try {
      await updateQuantity(item.id, newQuantity)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleRemove = async () => {
    if (confirm('Удалить товар из корзины?')) {
      await removeFromCart(item.id)
    }
  }

  const isInStock = item.product.stock > 0

  return (
    <div className="card p-4">
      <div className="flex items-center space-x-4">
        {/* Изображение товара */}
        <div className="flex-shrink-0 h-20 w-20">
          <Link href={`/products/${item.product.id}`}>
            {item.product.image ? (
              <Image
                src={item.product.image}
                alt={item.product.name}
                width={80}
                height={80}
                className="h-20 w-20 object-cover rounded-lg"
              />
            ) : (
              <div className="h-20 w-20 bg-gray-200 rounded-lg flex items-center justify-center">
                <span className="text-gray-400 text-xs">Нет фото</span>
              </div>
            )}
          </Link>
        </div>

        {/* Информация о товаре */}
        <div className="flex-1 min-w-0">
          <Link href={`/products/${item.product.id}`}>
            <h3 className="text-lg font-semibold text-gray-900 hover:text-primary-600 transition-colors">
              {item.product.name}
            </h3>
          </Link>
          <p className="text-sm text-gray-600">
            {item.product.category.name}
          </p>
          <p className="text-sm text-gray-500">
            {formatPrice(item.product.price)} за шт.
          </p>
          {!isInStock && (
            <p className="text-sm text-red-600 font-medium">
              Нет в наличии
            </p>
          )}
        </div>

        {/* Управление количеством */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleQuantityChange(item.quantity - 1)}
              disabled={item.quantity <= 1 || isUpdating}
              className="p-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Minus className="h-4 w-4" />
            </button>
            
            <span className="text-lg font-medium w-8 text-center">
              {item.quantity}
            </span>
            
            <button
              onClick={() => handleQuantityChange(item.quantity + 1)}
              disabled={item.quantity >= item.product.stock || isUpdating}
              className="p-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {/* Цена */}
          <div className="text-right">
            <p className="text-lg font-bold text-gray-900">
              {formatPrice(item.product.price * item.quantity)}
            </p>
          </div>

          {/* Кнопка удаления */}
          <button
            onClick={handleRemove}
            className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
            title="Удалить из корзины"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
