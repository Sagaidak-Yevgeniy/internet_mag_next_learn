'use client'

import { useState } from 'react'
import { Header } from '@/components/Header'
import { ProductGrid } from '@/components/ProductGrid'
import { CategoryFilter } from '@/components/CategoryFilter'
import { SearchBar } from '@/components/SearchBar'

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)

  const handleSearch = (query: string) => {
    setSearchQuery(query)
  }

  const handleCategoryChange = (categoryId: string | null) => {
    setSelectedCategoryId(categoryId)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Заголовок */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Добро пожаловать в наш магазин!
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Откройте для себя широкий ассортимент качественных товаров по доступным ценам
          </p>
        </div>

        {/* Поиск и фильтры */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <SearchBar onSearch={handleSearch} />
            <CategoryFilter 
              onCategoryChange={handleCategoryChange}
              selectedCategoryId={selectedCategoryId}
            />
          </div>
        </div>

        {/* Сетка товаров */}
        <ProductGrid 
          searchQuery={searchQuery}
          categoryId={selectedCategoryId || undefined}
        />
      </main>
    </div>
  )
}
