'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Heart, ShoppingCart, Eye } from 'lucide-react'
import { formatPrice, truncateText } from '@/lib/utils'
import { useCart } from '@/components/CartProvider'
import { useFavorites } from '@/components/FavoritesProvider'
import { useAuth } from './AuthProvider'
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
}

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const { user } = useAuth()
  const { addToCart, cartItems } = useCart()
  const { addToFavorites, removeFromFavoritesByProductId, favoriteItems } = useFavorites()
  const [isAddingToCart, setIsAddingToCart] = useState(false)
  const [isTogglingFavorite, setIsTogglingFavorite] = useState(false)
  const [imageError, setImageError] = useState(false)

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Войдите в систему для добавления товара в корзину')
      return
    }

    setIsAddingToCart(true)
    try {
      await addToCart(product.id, 1)
      toast.success('Товар добавлен в корзину')
    } catch (error) {
      toast.error('Ошибка добавления в корзину')
    } finally {
      setIsAddingToCart(false)
    }
  }

  const handleToggleFavorite = async () => {
    if (!user) {
      toast.error('Войдите в систему для добавления товара в избранное')
      return
    }

    setIsTogglingFavorite(true)
    try {
      if (isProductFavorite) {
        await removeFromFavoritesByProductId(product.id)
        toast.success('Товар удален из избранного')
      } else {
        await addToFavorites(product.id)
        toast.success('Товар добавлен в избранное')
      }
    } catch (error) {
      toast.error('Ошибка изменения избранного')
    } finally {
      setIsTogglingFavorite(false)
    }
  }

  const isInStock = product.stock > 0
  const isProductFavorite = favoriteItems?.some(item => item.product.id === product.id) || false

  return (
    <div className="card group hover:shadow-lg transition-shadow duration-200">
      {/* Изображение товара */}
      <div className="relative aspect-square overflow-hidden rounded-t-lg">
        {product.image && !imageError ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-200"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl mb-2">📦</div>
              <span className="text-primary-600 text-sm font-medium">{product.name}</span>
            </div>
          </div>
        )}
        
        {/* Кнопка избранного */}
        <button
          onClick={handleToggleFavorite}
          disabled={isTogglingFavorite}
          className="absolute top-2 right-2 p-1.5 bg-white/90 backdrop-blur-sm rounded-full shadow-md hover:shadow-lg transition-all duration-200 hover:bg-white disabled:opacity-50"
        >
          <Heart 
            className={`h-4 w-4 ${
              isProductFavorite ? 'fill-red-500 text-red-500' : 'text-gray-400 hover:text-red-500'
            }`} 
          />
        </button>

        {/* Статус товара */}
        {!isInStock && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <span className="text-white font-medium">Нет в наличии</span>
          </div>
        )}
      </div>

      {/* Информация о товаре */}
      <div className="p-4">
        {/* Категория */}
        <span className="text-xs text-primary-600 font-medium">
          {product.category.name}
        </span>

        {/* Название */}
        <Link href={`/products/${product.id}`}>
          <h3 className="text-lg font-semibold text-gray-900 mt-1 mb-2 hover:text-primary-600 transition-colors cursor-pointer">
            {truncateText(product.name, 50)}
          </h3>
        </Link>

        {/* Описание */}
        <p className="text-gray-600 text-sm mb-3">
          {truncateText(product.description, 80)}
        </p>

        {/* Цена */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-xl font-bold text-gray-900">
            {formatPrice(product.price)}
          </span>
          {isInStock && (
            <span className="text-sm text-green-600">
              В наличии: {product.stock}
            </span>
          )}
        </div>

        {/* Кнопки действий */}
        <div className="flex items-center justify-between">
          <Link
            href={`/products/${product.id}`}
            className="flex-1 btn btn-outline flex items-center justify-center text-sm py-2"
          >
            <Eye className="h-4 w-4 mr-1" />
            Подробнее
          </Link>
          
          <button
            onClick={handleAddToCart}
            disabled={!isInStock || isAddingToCart}
            className="ml-2 p-2 btn btn-primary rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
            title={isAddingToCart ? 'Добавление...' : 'В корзину'}
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
