import { NextResponse } from 'next/server'

export async function POST() {
  try {
    // Создаем ответ
    const response = NextResponse.json(
      { message: 'Успешный выход из системы' },
      { status: 200 }
    )

    // Удаляем токен из cookie
    response.cookies.set('auth-token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0 // Устанавливаем срок действия в 0, чтобы удалить cookie
    })

    return response
  } catch (error) {
    console.error('Ошибка выхода:', error)
    return NextResponse.json(
      { error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    )
  }
}
