Для запуска:

1. В корне создать .env с указанием:
```env
POSTGRES_HOST=
POSTGRES_PORT=
POSTGRES_DB=
POSTGRES_USER=
POSTGRES_PASSWORD=
```

2. В ./backend создать .env с указанием:
```env
DB_HOST=
DB_PORT=
DB_NAME=
DB_USER=
DB_PASSWORD=
```

3. В корне запустить команду:
```bash
docker compose up -d
```

Тесты:

```bash
cd backend && npm ci && npm test
cd ../frontend && npm ci && npm test
```

Backend-тесты используют Jest + Supertest с моком PostgreSQL, frontend-тесты — Vitest + React Testing Library (jsdom).
