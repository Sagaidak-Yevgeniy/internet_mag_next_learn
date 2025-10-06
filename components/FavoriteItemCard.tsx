'use client'

import { useState } from 'react'
import { useFavorites } from '@/components/FavoritesProvider'
import { useCart } from '@/components/CartProvider'
import { formatPrice } from '@/lib/utils'
import { Heart, ShoppingCart, Trash2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface FavoriteItem {
  id: string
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

interface FavoriteItemCardProps {
  item: FavoriteItem
}

export function FavoriteItemCard({ item }: FavoriteItemCardProps) {
  const { removeFromFavorites } = useFavorites()
  const { addToCart } = useCart()
  const [isRemoving, setIsRemoving] = useState(false)
  const [isAddingToCart, setIsAddingToCart] = useState(false)

  const handleRemove = async () => {
    setIsRemoving(true)
    try {
      await removeFromFavorites(item.id)
      toast.success('Товар удален из избранного')
    } catch (error) {
      console.error('Ошибка удаления из избранного:', error)
    } finally {
      setIsRemoving(false)
    }
  }

  const handleAddToCart = async () => {
    setIsAddingToCart(true)
    try {
      await addToCart(item.product.id, 1)
      toast.success('Товар добавлен в корзину')
    } catch (error) {
      console.error('Ошибка добавления в корзину:', error)
    } finally {
      setIsAddingToCart(false)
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
          <p className="text-lg font-bold text-primary-600">
            {formatPrice(item.product.price)}
          </p>
          {!isInStock && (
            <p className="text-sm text-red-600 font-medium">
              Нет в наличии
            </p>
          )}
        </div>

        {/* Кнопки действий */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleAddToCart}
            disabled={!isInStock || isAddingToCart}
            className="btn btn-primary flex items-center"
          >
            {isAddingToCart ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Добавление...
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4 mr-2" />
                В корзину
              </>
            )}
          </button>

          <button
            onClick={handleRemove}
            disabled={isRemoving}
            className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
            title="Удалить из избранного"
          >
            {isRemoving ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
            ) : (
              <Heart className="h-4 w-4 fill-current" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
