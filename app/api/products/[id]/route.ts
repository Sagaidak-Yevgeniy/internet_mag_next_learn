import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAdmin } from '@/lib/auth'

// GET /api/products/[id] - Получение товара по ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        category: true
      }
    })

    if (!product) {
      return NextResponse.json(
        { error: 'Товар не найден' },
        { status: 404 }
      )
    }

    return NextResponse.json({ product })
  } catch (error) {
    console.error('Ошибка получения товара:', error)
    return NextResponse.json(
      { error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    )
  }
}

// PUT /api/products/[id] - Обновление товара (только для админов)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Проверяем права администратора
    if (!(await isAdmin())) {
      return NextResponse.json(
        { error: 'Недостаточно прав' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { name, description, price, image, stock, categoryId } = body

    // Проверяем существование товара
    const existingProduct = await prisma.product.findUnique({
      where: { id: params.id }
    })

    if (!existingProduct) {
      return NextResponse.json(
        { error: 'Товар не найден' },
        { status: 404 }
      )
    }

    // Валидация входных данных
    if (price !== undefined && price <= 0) {
      return NextResponse.json(
        { error: 'Цена должна быть больше 0' },
        { status: 400 }
      )
    }

    if (stock !== undefined && stock < 0) {
      return NextResponse.json(
        { error: 'Количество товара не может быть отрицательным' },
        { status: 400 }
      )
    }

    // Проверяем существование категории, если она указана
    if (categoryId) {
      const category = await prisma.category.findUnique({
        where: { id: categoryId }
      })

      if (!category) {
        return NextResponse.json(
          { error: 'Категория не найдена' },
          { status: 404 }
        )
      }
    }

    // Обновляем товар
    const product = await prisma.product.update({
      where: { id: params.id },
      data: {
        ...(name && { name }),
        ...(description && { description }),
        ...(price !== undefined && { price: parseFloat(price) }),
        ...(image !== undefined && { image }),
        ...(stock !== undefined && { stock: parseInt(stock) }),
        ...(categoryId && { categoryId })
      },
      include: {
        category: true
      }
    })

    return NextResponse.json(
      { 
        message: 'Товар успешно обновлен',
        product 
      }
    )
  } catch (error) {
    console.error('Ошибка обновления товара:', error)
    return NextResponse.json(
      { error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    )
  }
}

// DELETE /api/products/[id] - Удаление товара (только для админов)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Проверяем права администратора
    if (!(await isAdmin())) {
      return NextResponse.json(
        { error: 'Недостаточно прав' },
        { status: 403 }
      )
    }

    // Проверяем существование товара
    const existingProduct = await prisma.product.findUnique({
      where: { id: params.id }
    })

    if (!existingProduct) {
      return NextResponse.json(
        { error: 'Товар не найден' },
        { status: 404 }
      )
    }

    // Удаляем товар
    await prisma.product.delete({
      where: { id: params.id }
    })

    return NextResponse.json(
      { message: 'Товар успешно удален' }
    )
  } catch (error) {
    console.error('Ошибка удаления товара:', error)
    return NextResponse.json(
      { error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    )
  }
}
