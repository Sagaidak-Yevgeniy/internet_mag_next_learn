import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Начинаем заполнение базы данных...')

  // Создаем категории
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { name: 'Электроника' },
      update: {},
      create: {
        name: 'Электроника',
        description: 'Смартфоны, ноутбуки, планшеты и другая электроника'
      }
    }),
    prisma.category.upsert({
      where: { name: 'Одежда' },
      update: {},
      create: {
        name: 'Одежда',
        description: 'Мужская и женская одежда'
      }
    }),
    prisma.category.upsert({
      where: { name: 'Книги' },
      update: {},
      create: {
        name: 'Книги',
        description: 'Художественная и техническая литература'
      }
    })
  ])

  console.log('✅ Категории созданы')

  // Создаем админа
  const hashedPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password: hashedPassword,
      name: 'Администратор',
      role: 'ADMIN'
    }
  })

  // Создаем тестового пользователя
  const userPassword = await bcrypt.hash('user123', 10)
  const user = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      password: userPassword,
      name: 'Тестовый Пользователь',
      role: 'CUSTOMER'
    }
  })

  console.log('✅ Пользователи созданы')

  // Создаем товары
  const products = await Promise.all([
    prisma.product.upsert({
      where: { id: 'product-1' },
      update: {},
      create: {
        id: 'product-1',
        name: 'iPhone 15 Pro',
        description: 'Новейший смартфон от Apple с титановым корпусом',
        price: 99999,
        image: '/images/iphone15.jpg',
        stock: 10,
        categoryId: categories[0].id
      }
    }),
    prisma.product.upsert({
      where: { id: 'product-2' },
      update: {},
      create: {
        id: 'product-2',
        name: 'MacBook Air M2',
        description: 'Ультратонкий ноутбук с чипом M2',
        price: 129999,
        image: '/images/macbook.jpg',
        stock: 5,
        categoryId: categories[0].id
      }
    }),
    prisma.product.upsert({
      where: { id: 'product-3' },
      update: {},
      create: {
        id: 'product-3',
        name: 'Джинсы Levis',
        description: 'Классические джинсы из денима',
        price: 4999,
        image: '/images/jeans.jpg',
        stock: 20,
        categoryId: categories[1].id
      }
    }),
    prisma.product.upsert({
      where: { id: 'product-4' },
      update: {},
      create: {
        id: 'product-4',
        name: 'Футболка Nike',
        description: 'Спортивная футболка из дышащей ткани',
        price: 2999,
        image: '/images/tshirt.jpg',
        stock: 50,
        categoryId: categories[1].id
      }
    }),
    prisma.product.upsert({
      where: { id: 'product-5' },
      update: {},
      create: {
        id: 'product-5',
        name: 'JavaScript: Подробное руководство',
        description: 'Полное руководство по JavaScript от Дэвида Флэнагана',
        price: 2499,
        image: '/images/js-book.jpg',
        stock: 15,
        categoryId: categories[2].id
      }
    }),
    prisma.product.upsert({
      where: { id: 'product-6' },
      update: {},
      create: {
        id: 'product-6',
        name: 'React в действии',
        description: 'Практическое руководство по React',
        price: 1999,
        image: '/images/react-book.jpg',
        stock: 12,
        categoryId: categories[2].id
      }
    })
  ])

  console.log('✅ Товары созданы')
  console.log('🎉 База данных успешно заполнена!')
  console.log('\n📋 Тестовые данные:')
  console.log('👤 Админ: admin@example.com / admin123')
  console.log('👤 Пользователь: user@example.com / user123')
}

main()
  .catch((e) => {
    console.error('❌ Ошибка при заполнении базы данных:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
