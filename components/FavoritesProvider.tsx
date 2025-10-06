'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '@/components/AuthProvider'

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

interface FavoritesContextType {
  favoriteItems: FavoriteItem[]
  loading: boolean
  addToFavorites: (productId: string) => Promise<boolean>
  removeFromFavorites: (favoriteItemId: string) => Promise<boolean>
  removeFromFavoritesByProductId: (productId: string) => Promise<boolean>
  toggleFavorite: (productId: string) => Promise<boolean>
  isFavorite: (productId: string) => boolean
  refreshFavorites: () => Promise<void>
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined)

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [favoriteItems, setFavoriteItems] = useState<FavoriteItem[]>([])
  const [loading, setLoading] = useState(false)

  // Загрузка избранного
  const fetchFavorites = async () => {
    if (!user) {
      setFavoriteItems([])
      return
    }

    try {
      console.log('FavoritesProvider - fetchFavorites called')
      setLoading(true)
      const response = await fetch('/api/favorites')
      if (response.ok) {
        const data = await response.json()
        console.log('FavoritesProvider - Favorites data received:', data.favoriteItems)
        setFavoriteItems(data.favoriteItems)
      } else {
        console.log('FavoritesProvider - Failed to fetch favorites, status:', response.status)
        setFavoriteItems([])
      }
    } catch (error) {
      console.error('FavoritesProvider - Ошибка загрузки избранного:', error)
      setFavoriteItems([])
    } finally {
      setLoading(false)
    }
  }

  // Добавление товара в избранное
  const addToFavorites = async (productId: string) => {
    if (!user) {
      toast.error('Необходимо войти в систему')
      return false
    }

    try {
      const response = await fetch('/api/favorites', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId }),
      })

      if (response.ok) {
        const data = await response.json()
        // Мгновенно обновляем локальное состояние
        setFavoriteItems(prev => [...prev, data.favoriteItem])
        toast.success('Товар добавлен в избранное')
        return true
      } else {
        const data = await response.json()
        toast.error(data.error || 'Ошибка добавления в избранное')
        return false
      }
    } catch (error) {
      console.error('Ошибка добавления в избранное:', error)
      toast.error('Ошибка добавления в избранное')
      return false
    }
  }

  // Удаление товара из избранного
  const removeFromFavorites = async (favoriteItemId: string) => {
    try {
      const response = await fetch(`/api/favorites/${favoriteItemId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        // Мгновенно обновляем локальное состояние
        setFavoriteItems(prev => prev.filter(item => item.id !== favoriteItemId))
        toast.success('Товар удален из избранного')
        return true
      } else {
        const data = await response.json()
        toast.error(data.error || 'Ошибка удаления из избранного')
        return false
      }
    } catch (error) {
      console.error('Ошибка удаления из избранного:', error)
      toast.error('Ошибка удаления из избранного')
      return false
    }
  }

  // Удаление товара из избранного по ID продукта
  const removeFromFavoritesByProductId = async (productId: string) => {
    const favoriteItem = favoriteItems.find(item => item.product.id === productId)
    if (favoriteItem) {
      return await removeFromFavorites(favoriteItem.id)
    }
    return false
  }

  // Переключение избранного (добавить/удалить)
  const toggleFavorite = async (productId: string) => {
    const existingItem = favoriteItems.find(item => item.product.id === productId)
    
    if (existingItem) {
      return await removeFromFavorites(existingItem.id)
    } else {
      return await addToFavorites(productId)
    }
  }

  // Проверка, находится ли товар в избранном
  const isFavorite = (productId: string) => {
    return favoriteItems.some(item => item.product.id === productId)
  }

  // Принудительное обновление избранного
  const refreshFavorites = async () => {
    await fetchFavorites()
  }

  // Загружаем избранное при изменении пользователя
  useEffect(() => {
    console.log('FavoritesProvider - useEffect triggered, user:', user)
    if (user) {
      console.log('FavoritesProvider - User exists, fetching favorites')
      fetchFavorites()
    } else {
      console.log('FavoritesProvider - No user, clearing favorites')
      setFavoriteItems([])
    }
  }, [user])

  const value: FavoritesContextType = {
    favoriteItems,
    loading,
    addToFavorites,
    removeFromFavorites,
    removeFromFavoritesByProductId,
    toggleFavorite,
    isFavorite,
    refreshFavorites,
  }

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  )
}

export function useFavorites() {
  const context = useContext(FavoritesContext)
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider')
  }
  return context
}
