import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

// PUT /api/cart/[id] - Обновление количества товара в корзине
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Пользователь не авторизован' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { quantity } = body

    if (quantity === undefined || quantity < 0) {
      return NextResponse.json(
        { error: 'Количество должно быть больше или равно 0' },
        { status: 400 }
      )
    }

    // Проверяем существование элемента корзины
    const existingCartItem = await prisma.cartItem.findFirst({
      where: {
        id: params.id,
        userId: user.id
      },
      include: {
        product: true
      }
    })

    if (!existingCartItem) {
      return NextResponse.json(
        { error: 'Элемент корзины не найден' },
        { status: 404 }
      )
    }

    // Проверяем наличие товара на складе
    if (quantity > existingCartItem.product.stock) {
      return NextResponse.json(
        { error: 'Недостаточно товара на складе' },
        { status: 400 }
      )
    }

    let cartItem

    if (quantity === 0) {
      // Удаляем элемент из корзины
      await prisma.cartItem.delete({
        where: { id: params.id }
      })
      return NextResponse.json(
        { message: 'Товар удален из корзины' }
      )
    } else {
      // Обновляем количество
      cartItem = await prisma.cartItem.update({
        where: { id: params.id },
        data: { quantity },
        include: {
          product: {
            include: {
              category: true
            }
          }
        }
      })
    }

    return NextResponse.json(
      { 
        message: 'Количество обновлено',
        cartItem 
      }
    )
  } catch (error) {
    console.error('Ошибка обновления корзины:', error)
    return NextResponse.json(
      { error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    )
  }
}

// DELETE /api/cart/[id] - Удаление товара из корзины
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Пользователь не авторизован' },
        { status: 401 }
      )
    }

    // Проверяем существование элемента корзины
    const existingCartItem = await prisma.cartItem.findFirst({
      where: {
        id: params.id,
        userId: user.id
      }
    })

    if (!existingCartItem) {
      return NextResponse.json(
        { error: 'Элемент корзины не найден' },
        { status: 404 }
      )
    }

    // Удаляем элемент из корзины
    await prisma.cartItem.delete({
      where: { id: params.id }
    })

    return NextResponse.json(
      { message: 'Товар удален из корзины' }
    )
  } catch (error) {
    console.error('Ошибка удаления из корзины:', error)
    return NextResponse.json(
      { error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    )
  }
}
