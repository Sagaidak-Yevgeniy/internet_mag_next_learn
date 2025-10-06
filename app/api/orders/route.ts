import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

// GET /api/orders - Получение заказов пользователя
export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Необходима авторизация' },
        { status: 401 }
      )
    }

    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      include: {
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                image: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json({ orders })
  } catch (error) {
    console.error('Ошибка получения заказов:', error)
    return NextResponse.json(
      { error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    )
  }
}

// POST /api/orders - Создание нового заказа
export async function POST(request: NextRequest) {
  try {
    console.log('API Orders - Starting order creation')
    
    const user = await getCurrentUser()
    if (!user) {
      console.log('API Orders - User not authenticated')
      return NextResponse.json(
        { error: 'Необходима авторизация' },
        { status: 401 }
      )
    }

    console.log('API Orders - User authenticated:', user.id)

    const body = await request.json()
    const { items } = body // items: [{ productId, quantity, price }]
    
    console.log('API Orders - Request body:', { items })

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Корзина пуста' },
        { status: 400 }
      )
    }

    // Вычисляем общую сумму
    const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    console.log('API Orders - Total calculated:', total)

    console.log('API Orders - Creating order with data:', {
      userId: user.id,
      total,
      status: 'PENDING',
      orderItems: items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.price
      }))
    })

    // Создаем заказ (временно без новых полей)
    const order = await prisma.order.create({
      data: {
        userId: user.id,
        total,
        status: 'PENDING',
        orderItems: {
          create: items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price
          }))
        }
      },
      include: {
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                image: true
              }
            }
          }
        }
      }
    })

    // Корзина будет очищена в клиентском коде через clearCart()
    console.log('API Orders - Order created successfully:', order.id)

    return NextResponse.json(
      { 
        message: 'Заказ успешно создан',
        order 
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('API Orders - Error creating order:', error)
    console.error('API Orders - Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    })
    return NextResponse.json(
      { error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    )
  }
}
