import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { prisma } from './prisma'
import { cookies } from 'next/headers'

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key'

// Типы для аутентификации
export interface User {
  id: string
  email: string
  name: string
  role: 'ADMIN' | 'CUSTOMER'
}

export interface AuthResult {
  success: boolean
  user?: User
  token?: string
  error?: string
}

// Хеширование пароля
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

// Проверка пароля
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

// Генерация JWT токена
export function generateToken(user: User): string {
  return jwt.sign(
    { 
      userId: user.id, 
      email: user.email, 
      role: user.role 
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  )
}

// Верификация JWT токена
export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (error) {
    return null
  }
}

// Регистрация пользователя
export async function registerUser(
  email: string, 
  password: string, 
  name: string
): Promise<AuthResult> {
  try {
    // Проверяем, существует ли пользователь
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return {
        success: false,
        error: 'Пользователь с таким email уже существует'
      }
    }

    // Хешируем пароль
    const hashedPassword = await hashPassword(password)

    // Создаем пользователя
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: 'CUSTOMER'
      }
    })

    // Генерируем токен
    const token = generateToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    })

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      token
    }
  } catch (error) {
    console.error('Ошибка регистрации:', error)
    return {
      success: false,
      error: 'Ошибка при создании пользователя'
    }
  }
}

// Авторизация пользователя
export async function loginUser(
  email: string, 
  password: string
): Promise<AuthResult> {
  try {
    // Находим пользователя
    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (!user) {
      return {
        success: false,
        error: 'Неверный email или пароль'
      }
    }

    // Проверяем пароль
    const isValidPassword = await verifyPassword(password, user.password)

    if (!isValidPassword) {
      return {
        success: false,
        error: 'Неверный email или пароль'
      }
    }

    // Генерируем токен
    const token = generateToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    })

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      token
    }
  } catch (error) {
    console.error('Ошибка авторизации:', error)
    return {
      success: false,
      error: 'Ошибка при входе в систему'
    }
  }
}

// Получение текущего пользователя из токена
export async function getCurrentUser(): Promise<User | null> {
  try {
    const cookieStore = cookies()
    const token = cookieStore.get('auth-token')?.value

    if (!token) {
      return null
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return null
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true
      }
    })

    return user
  } catch (error) {
    console.error('Ошибка получения пользователя:', error)
    return null
  }
}

// Проверка прав администратора
export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser()
  return user?.role === 'ADMIN'
}
