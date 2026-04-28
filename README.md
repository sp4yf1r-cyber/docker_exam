# MicroShop — Мікросервісний інтернет-магазин

## Архітектура системи

```
┌─────────────────────────────────────────────────────────┐
│               Frontend  (React + TypeScript)             │
│               http://localhost:3000                       │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP /api/*
                       ▼
┌─────────────────────────────────────────────────────────┐
│               API Gateway  (nginx)                       │
│               http://localhost:8080                       │
│   /api/auth/*  /api/users/*  /api/products/*  /api/orders│
└──┬───────────┬──────────────┬──────────────┬────────────┘
   │           │              │              │
   ▼           ▼              ▼              ▼
┌──────┐  ┌────────┐  ┌──────────┐  ┌──────────┐
│ Auth │  │  User  │  │ Product  │  │  Order   │
│ :3001│  │ :3002  │  │ :3003    │  │  :3004   │
└──────┘  └────────┘  └──────────┘  └──────────┘
   │           │         │  Redis       │
PostgreSQL  PostgreSQL  PostgreSQL   PostgreSQL
 (authdb)   (userdb)  (productdb)   (orderdb)
                                         │
                    RabbitMQ ◄───────────┘
                        │
                        ▼
              ┌──────────────────┐
              │  Notification    │
              │  Service :3005   │
              └──────────────────┘
```

## Технологічний стек

| Компонент          | Технологія                          |
|--------------------|-------------------------------------|
| Backend            | Node.js 20 + NestJS 10              |
| Frontend           | React 18 + TypeScript + Vite        |
| API Gateway        | nginx 1.25 (port 8080)              |
| База даних         | PostgreSQL 15 (окрема БД на сервіс) |
| Кеш                | Redis 7 (products, TTL 300s)        |
| Черга повідомлень  | RabbitMQ 3.12                       |
| Контейнеризація    | Docker + Docker Compose             |
| Аутентифікація     | JWT + Passport + ThrottlerGuard     |
| Безпека            | helmet, rate-limiting, CORS         |
| API Docs           | Swagger UI (`/docs` на кожному сервісі) |
| i18n               | i18next (uk / en)                   |
| State Management   | Zustand                             |
| CI/CD              | GitHub Actions (.github/workflows/ci.yml) |

## Мікросервіси

| Сервіс               | Порт | Swagger                         | Опис                                      |
|----------------------|------|-------------------------------------------|
| auth-service         | 3001 | Реєстрація, логін, JWT, ролі              |
| user-service         | 3002 | Профілі користувачів                      |
| product-service      | 3003 | CRUD товарів, категорії, Redis-кеш        |
| order-service        | 3004 | Замовлення, статуси, RabbitMQ publisher   |
| notification-service | 3005 | RabbitMQ consumer, симуляція email        |
| frontend             | 3000 | SPA (React + TypeScript)                  |

## Швидкий запуск

### Потрібно мати встановлено:
- Docker Desktop
- Docker Compose

### Запуск одною командою:

```bash
docker-compose up --build
```

Після запуску:
- **Frontend**: http://localhost:3000
- **Auth API**: http://localhost:3001/api
- **Product API**: http://localhost:3003/api
- **Order API**: http://localhost:3004/api
- **RabbitMQ Management**: http://localhost:15672 (shopuser/shoppassword)

## RabbitMQ події

| Подія              | Хто публікує    | Хто слухає           |
|--------------------|-----------------|----------------------|
| `user.registered`  | auth-service    | notification-service |
| `order.created`    | order-service   | notification-service |
| `order.paid`       | order-service   | notification-service |

Notification Service логує симульовані email у консоль контейнера `shop_notification`.

## Redis кешування (product-service)

- `GET /api/products` → кеш ключ `products:all:*` (TTL 300s)
- `GET /api/products/:id` → кеш ключ `products:<id>` (TTL 300s)
- Інвалідація при `POST`, `PUT`, `DELETE` товарів

## Ролева модель

| Дія                       | Admin | Customer |
|---------------------------|-------|----------|
| Переглядати товари        | ✅    | ✅       |
| CRUD товарів              | ✅    | ❌       |
| Створювати замовлення     | ❌    | ✅       |
| Переглядати свої замовлення| ❌   | ✅       |
| Переглядати всі замовлення| ✅    | ❌       |
| Змінювати статус замовлення| ✅   | ❌       |

## API ендпоінти

### Auth Service (port 3001)
```
POST /api/auth/register  — реєстрація
POST /api/auth/login     — логін, отримання JWT
GET  /api/auth/me        — поточний користувач (JWT)
GET  /api/auth/profile   — профіль з БД (JWT)
```

### Product Service (port 3003)
```
GET    /api/products              — список (кешується в Redis)
GET    /api/products/:id          — деталі (кешується в Redis)
POST   /api/products              — створити (Admin)
PUT    /api/products/:id          — оновити (Admin)
DELETE /api/products/:id          — видалити (Admin)
GET    /api/categories            — список категорій
POST   /api/categories            — створити категорію (Admin)
```

### Order Service (port 3004)
```
POST /api/orders              — створити замовлення (Customer)
GET  /api/orders/my           — мої замовлення (Customer)
GET  /api/orders              — всі замовлення (Admin)
GET  /api/orders/:id          — деталі замовлення
PUT  /api/orders/:id/status   — змінити статус (Admin)
```

## Сценарій демонстрації

1. Відкрити http://localhost:3000
2. Зареєструватися як `admin`
3. В Admin Panel → додати категорії та товари
4. Зареєструватися (нова вкладка / інкогніто) як `customer`
5. Переглянути каталог, додати до кошика, оформити замовлення
6. Відкрити RabbitMQ Management (http://localhost:15672) — переглянути чергу
7. Переглянути логи `shop_notification`:
   ```bash
   docker logs shop_notification -f
   ```
8. В Admin Panel → Управління замовленнями → змінити статус на `paid`
9. Перевірити ще один email-лог у notification-service

## i18n

- Перемикання мови: кнопки **EN / UA** у навбарі
- Backend отримує мову через заголовок `Accept-Language`
- Повідомлення про помилки локалізовані (uk/en)

## Структура проекту

```
microshop/
├── docker-compose.yml
├── init-db.sql
├── auth-service/          # NestJS — JWT аутентифікація
├── user-service/          # NestJS — профілі
├── product-service/       # NestJS — товари + Redis
├── order-service/         # NestJS — замовлення + RabbitMQ
├── notification-service/  # NestJS — споживач подій
└── frontend/              # React + TypeScript + Vite
```
