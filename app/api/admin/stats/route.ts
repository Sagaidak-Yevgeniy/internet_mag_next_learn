import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAdmin } from '@/lib/auth'

// GET /api/admin/stats - Получение статистики для админ-панели
export async function GET() {
  try {
    // Проверяем права администратора
    if (!(await isAdmin())) {
      return NextResponse.json(
        { error: 'Недостаточно прав' },
        { status: 403 }
      )
    }

    // Получаем статистику параллельно
    const [
      productsCount,
      usersCount,
      ordersCount,
      revenueResult
    ] = await Promise.all([
      prisma.product.count(),
      prisma.user.count(),
      prisma.order.count(),
      prisma.order.aggregate({
        _sum: {
          total: true
        },
        where: {
          status: {
            in: ['DELIVERED', 'PROCESSING', 'SHIPPED']
          }
        }
      })
    ])

    const stats = {
      products: productsCount,
      users: usersCount,
      orders: ordersCount,
      revenue: revenueResult._sum.total || 0
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Ошибка получения статистики:', error)
    return NextResponse.json(
      { error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    )
  }
}
