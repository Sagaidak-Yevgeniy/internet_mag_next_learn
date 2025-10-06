'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Header } from '@/components/Header'
import { useAuth } from '@/components/AuthProvider'
import { useCart } from '@/components/CartProvider'
import { useFavorites } from '@/components/FavoritesProvider'
import { formatPrice } from '@/lib/utils'
import { ArrowLeft, ShoppingCart, Heart, Plus, Minus, Package, Star } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import Image from 'next/image'

interface Product {
  id: string
  name: string
  description: string
  price: number
  stock: number
  image?: string
  category: {
    id: string
    name: string
  }
}

export default function ProductPage() {
  const { user } = useAuth()
  const { addToCart } = useCart()
  const { addToFavorites, removeFromFavorites, favoriteItems } = useFavorites()
  const params = useParams()
  const router = useRouter()
  const productId = params.id as string

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [addingToCart, setAddingToCart] = useState(false)

  useEffect(() => {
    if (productId) {
      fetchProduct()
    }
  }, [productId])

  const fetchProduct = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/products/${productId}`)
      
      if (response.ok) {
        const data = await response.json()
        setProduct(data.product)
      } else {
        toast.error('Товар не найден')
        router.push('/')
      }
    } catch (error) {
      console.error('Ошибка загрузки товара:', error)
      toast.error('Ошибка загрузки товара')
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = async () => {
    if (!product) return

    setAddingToCart(true)
    try {
      await addToCart(product.id, quantity)
      toast.success(`Добавлено ${quantity} шт. в корзину`)
    } catch (error) {
      console.error('Ошибка добавления в корзину:', error)
      toast.error('Ошибка добавления в корзину')
    } finally {
      setAddingToCart(false)
    }
  }

  const handleToggleFavorite = async () => {
    if (!product) return

    try {
      const isFavorite = favoriteItems.some(item => item.product.id === product.id)
      
      if (isFavorite) {
        await removeFromFavorites(product.id)
        toast.success('Удалено из избранного')
      } else {
        await addToFavorites(product.id)
        toast.success('Добавлено в избранное')
      }
    } catch (error) {
      console.error('Ошибка изменения избранного:', error)
      toast.error('Ошибка изменения избранного')
    }
  }

  const incrementQuantity = () => {
    if (product && quantity < product.stock) {
      setQuantity(prev => prev + 1)
    }
  }

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1)
    }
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

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Товар не найден</h1>
            <Link href="/" className="btn btn-primary">
              Вернуться на главную
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const isFavorite = favoriteItems.some(item => item.product.id === product.id)
  const isInStock = product.stock > 0

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center mb-8">
          <Link
            href="/"
            className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Назад к товарам
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {product.name}
            </h1>
            <p className="text-gray-600">
              {product.category.name}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Изображение товара */}
          <div className="space-y-4">
            <div className="relative aspect-square bg-white rounded-lg border border-gray-200 overflow-hidden">
              {product.image ? (
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-cover"
                  priority
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="h-24 w-24 text-gray-400" />
                </div>
              )}
            </div>
          </div>

          {/* Информация о товаре */}
          <div className="space-y-6">
            {/* Название и цена */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {product.name}
              </h2>
              <div className="flex items-center space-x-4">
                <span className="text-3xl font-bold text-primary-600">
                  {formatPrice(product.price)}
                </span>
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                  ))}
                  <span className="text-sm text-gray-600 ml-2">(4.8)</span>
                </div>
              </div>
            </div>

            {/* Описание */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Описание
              </h3>
              <p className="text-gray-700 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Наличие */}
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-700">Наличие:</span>
              {isInStock ? (
                <span className="text-sm text-green-600 font-medium">
                  В наличии ({product.stock} шт.)
                </span>
              ) : (
                <span className="text-sm text-red-600 font-medium">
                  Нет в наличии
                </span>
              )}
            </div>

            {/* Количество */}
            {isInStock && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Количество
                </label>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={decrementQuantity}
                    disabled={quantity <= 1}
                    className="p-2 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="text-lg font-medium w-12 text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={incrementQuantity}
                    disabled={quantity >= product.stock}
                    className="p-2 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Максимум: {product.stock} шт.
                </p>
              </div>
            )}

            {/* Кнопки действий */}
            <div className="space-y-4">
              <div className="flex space-x-4">
                <button
                  onClick={handleAddToCart}
                  disabled={!isInStock || addingToCart}
                  className="flex-1 btn btn-primary flex items-center justify-center"
                >
                  {addingToCart ? (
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
                  onClick={handleToggleFavorite}
                  className={`p-3 border rounded-lg transition-colors ${
                    isFavorite
                      ? 'border-red-300 bg-red-50 text-red-600'
                      : 'border-gray-300 hover:bg-gray-50 text-gray-600'
                  }`}
                >
                  <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
                </button>
              </div>

              {!isInStock && (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    Товар временно отсутствует. Оставьте заявку, и мы уведомим вас о поступлении.
                  </p>
                </div>
              )}
            </div>

            {/* Дополнительная информация */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Дополнительная информация
              </h3>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Категория:</span>
                  <span className="font-medium">{product.category.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Артикул:</span>
                  <span className="font-medium">#{product.id.slice(-8)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Доставка:</span>
                  <span className="font-medium text-green-600">Бесплатно</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}