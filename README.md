# Scripta — Digital Library

Clean, production-ready digital library. Express + React + PostgreSQL + Docker.

## Quick start

```bash
docker compose up --build
```

- **Library** → http://localhost:3000
- **Admin** → http://localhost:3000/admin  (login: admin@scripta.local / changeme123)
- **API** → http://localhost:5000/api/status

## Customize credentials

Edit `docker-compose.yml` environment section, or create a `.env` file:

```
JWT_SECRET=your-long-random-secret
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=yourpassword
```

## API

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/books` | — | List published books |
| GET | `/api/books/stats` | — | Stats |
| GET | `/api/books/:id` | — | Book detail |
| GET | `/api/books/:id/pdf` | — | Serve PDF |
| GET | `/api/search?q=` | — | Search |
| GET | `/api/status` | — | Health check |
| POST | `/api/auth/login` | — | Admin login |
| POST | `/api/books` | ✅ | Create book |
| PATCH | `/api/books/:id` | ✅ | Update book |
| DELETE | `/api/books/:id` | ✅ | Delete book |
| POST | `/api/books/:id/pdf` | ✅ | Upload PDF |
| GET | `/api/admin/books` | ✅ | All books (inc. drafts) |
| POST | `/api/admin/import` | ✅ | Bulk import JSON |
