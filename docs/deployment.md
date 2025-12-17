# Инструкция по развертыванию системы управления складом

## Общие требования

### Системные требования
- **Операционная система**: Linux (Ubuntu 20.04+ рекомендуется), Windows 10+, macOS 10.15+
- **Docker**: версия 20.10.0 или выше
- **Docker Compose**: версия 2.0.0 или выше
- **Git**: версия 2.30.0 или выше
- **Node.js**: версия 18.0.0 или выше
- **npm**: версия 8.0.0 или выше

### Компоненты системы
- **Backend**: NestJS приложение
- **База данных**: PostgreSQL 13+
- **Контейнеризация**: Docker & Docker Compose
- **Frontend**: Flutter приложение
- **Мониторинг**: Grafana, Prometheus
- **Уведомления**: Telegram Bot API

## Подготовка к развертыванию

### 1. Клонирование репозитория
```bash
git clone https://github.com/your-company/warehouse-management-system.git
cd warehouse-management-system
```

### 2. Установка зависимостей backend
```bash
# Установка зависимостей для backend
cd backend
npm install

# Возврат в корень проекта
cd ..
```

### 3. Настройка переменных окружения (`.env`)

Создайте файл `.env` в корне проекта:

```bash
# .env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=warehouse_db
DB_USERNAME=postgres
DB_PASSWORD=postgres
JWT_SECRET=your_jwt_secret_key
PORT=3000
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
FRONTEND_URL=http://localhost:3000
NODE_ENV=production
```

## Развертывание с помощью Docker

### 1. Убедитесь, что Docker и Docker Compose установлены:
```bash
docker --version
docker-compose --version
```

### 2. Проверьте файл `docker-compose.yml`:
```yaml
version: '3.8'

services:
  db:
    image: postgres:14-alpine
    restart: always
    environment:
      POSTGRES_DB: ${DB_NAME}
      POSTGRES_USER: ${DB_USERNAME}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USERNAME}"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build: .
    restart: always
    environment:
      DB_HOST: db
      DB_PORT: 5432
      DB_NAME: ${DB_NAME}
      DB_USERNAME: ${DB_USERNAME}
      DB_PASSWORD: ${DB_PASSWORD}
      JWT_SECRET: ${JWT_SECRET}
      TELEGRAM_BOT_TOKEN: ${TELEGRAM_BOT_TOKEN}
    ports:
      - "3000:3000"
    depends_on:
      db:
        condition: service_healthy
    volumes:
      - ./storage:/app/storage
    command: >
      sh -c "npm run migration:run && npm run start:prod"

  grafana:
    image: grafana/grafana-enterprise
    restart: always
    ports:
      - "3001:3000"
    volumes:
      - grafana_data:/var/lib/grafana
      - ./grafana/provisioning:/etc/grafana/provisioning
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin

volumes:
  postgres_data:
  grafana_data:
```

### 3. Запуск системы
```bash
# Поднимите все сервисы
docker-compose up -d

# Проверьте статус сервисов
docker-compose ps
```

### 4. Проверка запуска
```bash
# Проверить логи backend
docker-compose logs backend

# Проверить логи базы данных
docker-compose logs db
```

## Миграция базы данных

### 1. Запуск миграций вручную (если необходимо)
```bash
# Запуск миграций через Docker
docker-compose exec backend npm run migration:run

# Создание новой миграции (если разрабатываете)
docker-compose exec backend npm run migration:generate src/migrations/NewMigrationName
```

### 2. Резервное копирование базы данных
```bash
# Создание дампа базы данных
docker-compose exec db pg_dump -U postgres warehouse_db > backup_$(date +%Y%m%d_%H%M%S).sql

# Восстановление из дампа
docker-compose exec -T db psql -U postgres warehouse_db < backup_file.sql
```

## Настройка Flutter приложения (Mobile)

### 1. Установка Flutter SDK
Следуйте официальной инструкции: https://docs.flutter.dev/get-started/install

### 2. Настройка конфигурации подключения
В файле `flutter_app/lib/config/api_config.dart` укажите URL backend:

```dart
class ApiConfig {
  static const String baseUrl = 'http://localhost:3000/api'; // Замените на ваш сервер
}
```

### 3. Установка зависимостей и сборка
```bash
cd flutter_app
flutter pub get
flutter build apk # Для Android
flutter build ios # Для iOS (на macOS)
```

## Настройка мониторинга

### 1. Доступ к Grafana
- Откройте браузер по адресу: http://localhost:3001
- Введите учетные данные: admin / admin (первый вход)
- Смените пароль при первом входе

### 2. Настройка источника данных (datasource)
- В Grafana перейдите в Configuration → Data Sources
- Добавьте новый источник Prometheus
- Укажите URL: http://backend:3000/metrics (если Prometheus настроен в том же compose файле)

### 3. Импорт дашбордов
- В Grafana перейдите в Create → Import
- Импортируйте дашборды из `/grafana/dashboards/`

## Конфигурация уведомлений

### 1. Настройка Telegram-бота
- Создайте бота через @BotFather в Telegram
- Получите токен и добавьте в `.env` как `TELEGRAM_BOT_TOKEN`
- Настройте webhook или polling в системе уведомлений

## Безопасность в продакшене

### 1. SSL-сертификаты
Рекомендуется использовать nginx как reverse proxy с SSL:

```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;

    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 2. Защита от DDoS
- Используйте rate limiting (уже встроен в приложение)
- Рассмотрите использование Cloudflare или подобных сервисов

## Обновление системы

### 1. Обновление кода
```bash
# Остановка текущих сервисов
docker-compose down

# Обновление кода из репозитория
git pull origin main

# Пересборка и запуск
docker-compose build
docker-compose up -d
```

### 2. Обновление миграций при необходимости
```bash
# Выполните миграции после обновления
docker-compose exec backend npm run migration:run
```

## Устранение неполадок

### 1. Распространенные проблемы

#### Проблема: База данных не запускается
**Решение**: Проверьте права доступа к volume:
```bash
sudo chown -R $USER:$USER ./volumes/postgres_data
```

#### Проблема: Backend не может подключиться к БД
**Решение**: Убедитесь, что имя сервиса БД совпадает с hostname в .env

#### Проблема: Медленная работа системы
**Решение**: Проверьте логи и реализуйте кеширование

### 2. Логирование и диагностика
```bash
# Просмотр всех логов
docker-compose logs -f

# Только backend логи
docker-compose logs -f backend
```

## Завершение работы

### Полная остановка
```bash
# Остановка всех сервисов
docker-compose down

# Остановка с удалением volumes (внимание: данные будут потеряны!)
docker-compose down -v
```

---

**Версия документа**: 1.0  
**Дата последнего обновления**: Декабрь 2025  
**Контакты поддержки**: your-support-email@example.com