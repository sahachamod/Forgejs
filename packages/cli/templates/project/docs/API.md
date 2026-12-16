# __APP_NAME__ API Reference

Base URL: `http://localhost:4000`

Interactive Swagger UI: `http://localhost:4000/docs`

## Authentication

All protected endpoints require a Bearer token in the `Authorization` header:

```
Authorization: Bearer <token>
```

### POST /api/v1/auth/register

Create a new user account.

| Field    | Type   | Required |
|----------|--------|----------|
| name     | string | yes      |
| email    | string | yes      |
| password | string | yes      |

### POST /api/v1/auth/login

Authenticate and receive a token.

| Field    | Type   | Required |
|----------|--------|----------|
| email    | string | yes      |
| password | string | yes      |

### GET /api/v1/auth/me

Returns the currently authenticated user.

---

## Resources

All resource endpoints follow RESTful conventions:

| Method | Path               | Action  |
|--------|--------------------|---------|
| GET    | /api/v1/{resource}     | List    |
| GET    | /api/v1/{resource}/:id | Show    |
| POST   | /api/v1/{resource}     | Create  |
| PUT    | /api/v1/{resource}/:id | Update  |
| DELETE | /api/v1/{resource}/:id | Destroy |

### Pagination

List endpoints accept query parameters:

| Param   | Default | Description          |
|---------|---------|----------------------|
| page    | 1       | Page number          |
| perPage | 15      | Items per page       |
| sort    | id      | Column to sort by    |
| order   | asc     | Sort direction       |

Response includes a `meta` object:

```json
{
  "data": [...],
  "meta": {
    "page": 1,
    "perPage": 15,
    "total": 42,
    "lastPage": 3
  }
}
```
