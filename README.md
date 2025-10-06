# Интернет-магазин Next.js

Полнофункциональный интернет-магазин, построенный на Next.js 14 с использованием TypeScript, Prisma, PostgreSQL и Tailwind CSS.

## 🚀 Особенности

### Для пользователей:
- **Каталог товаров** с поиском и фильтрацией по категориям
- **Корзина покупок** с мгновенным обновлением счетчиков
- **Избранное** с возможностью добавления/удаления товаров
- **Система заказов** с полным процессом оформления
- **Личный кабинет** с историей заказов
- **Адаптивный дизайн** для всех устройств

### Для администраторов:
- **Управление товарами** - добавление, редактирование, удаление
- **Управление категориями** - создание и редактирование категорий
- **Управление заказами** - просмотр и изменение статусов
- **Управление пользователями** - просмотр и управление пользователями
- **Статистика** - общая статистика магазина
- **Загрузка изображений** - поддержка загрузки файлов

## 🛠 Технологии

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL с Prisma ORM
- **Authentication**: JWT токены
- **File Upload**: Multer для загрузки изображений
- **Notifications**: React Hot Toast
- **Icons**: Lucide React

## 📁 Структура проекта

```
internet_mag/
├── app/                    # Next.js App Router
│   ├── admin/             # Админ панель
│   ├── api/               # API маршруты
│   ├── cart/              # Страница корзины
│   ├── checkout/          # Страница оформления заказа
│   ├── favorites/         # Страница избранного
│   ├── orders/            # Страница заказов
│   └── products/          # Страницы товаров
├── components/            # React компоненты
│   ├── AuthProvider.tsx   # Провайдер аутентификации
│   ├── CartProvider.tsx   # Провайдер корзины
│   ├── FavoritesProvider.tsx # Провайдер избранного
│   ├── OrdersProvider.tsx # Провайдер заказов
│   └── ...               # Другие компоненты
├── lib/                   # Утилиты и конфигурация
│   ├── auth.ts           # Функции аутентификации
│   ├── prisma.ts         # Конфигурация Prisma
│   └── utils.ts          # Общие утилиты
├── prisma/               # Схема базы данных
│   ├── schema.prisma     # Схема Prisma
│   └── seed.ts           # Начальные данные
└── public/               # Статические файлы
```

## 🚀 Быстрый старт

### 1. Клонирование репозитория
```bash
git clone https://github.com/Sagaidak-Yevgeniy/internet_mag_next_learn.git
cd internet_mag_next_learn
```

### 2. Установка зависимостей
```bash
npm install
```

### 3. Настройка базы данных
```bash
# Создайте файл .env на основе .env.example
cp .env.example .env

# Отредактируйте .env файл с вашими настройками:
# DATABASE_URL="postgresql://username:password@localhost:5432/internet_mag"
# JWT_SECRET="your-secret-key"
# NEXTAUTH_URL="http://localhost:3000"
# NEXTAUTH_SECRET="your-nextauth-secret"
```

### 4. Настройка Prisma
```bash
# Генерация Prisma клиента
npx prisma generate

# Применение миграций
npx prisma db push

# Заполнение базы тестовыми данными
npx prisma db seed
```

### 5. Запуск приложения
```bash
npm run dev
```

Приложение будет доступно по адресу: http://localhost:3000

## 👥 Роли пользователей

### Покупатель (CUSTOMER)
- Просмотр каталога товаров
- Добавление товаров в корзину и избранное
- Оформление заказов
- Просмотр истории заказов

### Администратор (ADMIN)
- Все функции покупателя
- Управление товарами и категориями
- Управление заказами и пользователями
- Просмотр статистики

## 🔧 API Endpoints

### Аутентификация
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход
- `POST /api/auth/logout` - Выход
- `GET /api/auth/me` - Получение текущего пользователя

### Товары
- `GET /api/products` - Список товаров (с пагинацией, поиском, фильтрацией)
- `GET /api/products/[id]` - Детали товара
- `POST /api/products` - Создание товара (только админ)
- `PUT /api/products/[id]` - Обновление товара (только админ)
- `DELETE /api/products/[id]` - Удаление товара (только админ)

### Корзина
- `GET /api/cart` - Получение корзины
- `POST /api/cart` - Добавление товара в корзину
- `PUT /api/cart/[id]` - Обновление количества
- `DELETE /api/cart/[id]` - Удаление из корзины
- `DELETE /api/cart` - Очистка корзины

### Избранное
- `GET /api/favorites` - Получение избранного
- `POST /api/favorites` - Добавление в избранное
- `DELETE /api/favorites/[id]` - Удаление из избранного

### Заказы
- `GET /api/orders` - Список заказов пользователя
- `GET /api/orders/[id]` - Детали заказа
- `POST /api/orders` - Создание заказа

### Админ API
- `GET /api/admin/stats` - Статистика
- `GET /api/admin/orders` - Все заказы
- `PUT /api/admin/orders/[id]` - Обновление статуса заказа
- `GET /api/admin/users` - Список пользователей
- `POST /api/admin/users` - Создание пользователя
- `PUT /api/admin/users/[id]` - Обновление пользователя
- `DELETE /api/admin/users/[id]` - Удаление пользователя

## 🎨 Особенности UI/UX

- **Мгновенные обновления** - все счетчики обновляются без перезагрузки
- **Адаптивный дизайн** - работает на всех устройствах
- **Темная тема** - современный дизайн с Tailwind CSS
- **Уведомления** - интуитивные уведомления о действиях
- **Загрузка изображений** - поддержка загрузки файлов
- **Поиск и фильтрация** - быстрый поиск товаров

## 📊 База данных

Проект использует PostgreSQL с Prisma ORM. Основные модели:

- **User** - пользователи системы
- **Product** - товары
- **Category** - категории товаров
- **CartItem** - товары в корзине
- **FavoriteItem** - избранные товары
- **Order** - заказы
- **OrderItem** - товары в заказе

## 🔐 Безопасность

- JWT токены для аутентификации
- Хеширование паролей с bcrypt
- Проверка прав доступа на уровне API
- Валидация входных данных
- Защита от CSRF атак

## 📝 Лицензия

Этот проект создан в образовательных целях.

## 🤝 Вклад в проект

1. Fork репозитория
2. Создайте feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit изменения (`git commit -m 'Add some AmazingFeature'`)
4. Push в branch (`git push origin feature/AmazingFeature`)
5. Откройте Pull Request

## 📞 Контакты

Автор: Sagaidak-Yevgeniy
Репозиторий: [https://github.com/Sagaidak-Yevgeniy/internet_mag_next_learn.git](https://github.com/Sagaidak-Yevgeniy/internet_mag_next_learn.git)