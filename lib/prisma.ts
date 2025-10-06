import { PrismaClient } from '@prisma/client'

// Создаем глобальную переменную для Prisma клиента
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Экспортируем Prisma клиент
// В development режиме переиспользуем существующий клиент
// В production создаем новый
export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
