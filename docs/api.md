# AccessPulse API

The API base path is `/api`. The local server defaults to `http://localhost:5000`. Protected endpoints require:

```http
Authorization: Bearer <JWT>
```

Registration creates regular `user` accounts only. Administrators are provisioned by an authorized operator, not through a public API.

## Authentication

### `POST /auth/register`

Body:

```json
{
  "name": "Example Reporter",
  "email": "reporter@example.com",
  "password": "at-least-eight-characters"
}
```

Returns `202` for both a newly created account and an address that already exists, with the same generic response. No token is issued; the user must sign in. Invalid input returns `400`.

### `POST /auth/login`

Body: `email` and `password`. On success, returns `200` with a JWT and safe user fields (`id`, `name`, `email`, `role`). Invalid credentials return `401`; invalid input returns `400`.

### `GET /auth/me`

Requires a valid JWT. Returns the current user's safe profile. Missing or invalid credentials return `401`.

### `GET /auth/admin`

Requires a valid JWT and the current database user must have the `admin` role. Non-admin users receive `403`.

## Reports

Report categories are `accessibility`, `infrastructure`, `safety`, and `other`. Status values are `pending`, `in-progress`, `resolved`, and `rejected`.

### `POST /reports`

Requires authentication. Creates a report for the authenticated user. Required fields: `title` (3–150 characters), `description` (10–5000 characters), and `category`. Optional `location` may include `address` (up to 300 characters), `latitude` (-90 to 90), and `longitude` (-180 to 180). Success returns `201`.

### `GET /reports`

Requires authentication. Regular users receive their own reports; administrators receive all reports. Results include the reporter's name and email and are sorted newest-first.

### `GET /reports/:id`

Requires authentication. Only the report owner or an administrator can read a report. Invalid IDs return `400`; missing reports return `404`; unauthorized access returns `403`.

### `PUT /reports/:id`

Requires authentication and report ownership or admin role. Updates one or more of `title`, `description`, and `category`; status is not editable through this endpoint. Empty updates and invalid field values return `400`.

### `PATCH /reports/:id/status`

Requires authentication and the `admin` role. Body:

```json
{ "status": "in-progress" }
```

Valid status changes update the report and create a `StatusEvent` in one MongoDB transaction. Setting the current status again is a no-op and does not create another event. Invalid IDs/statuses return `400`, missing reports return `404`, and non-admin callers receive `403`.

### `GET /reports/:id/history`

Requires authentication. Only the report owner or an administrator may read its history. Returns:

```json
{
  "success": true,
  "count": 1,
  "history": [
    {
      "previousStatus": "pending",
      "newStatus": "in-progress",
      "changedBy": {
        "name": "Example Administrator",
        "role": "admin"
      },
      "createdAt": "2026-01-01T10:00:00.000Z"
    }
  ]
}
```

History is chronological (oldest-first). The populated changer includes only name and role. An empty history returns `200` with `count: 0` and an empty array.

## Health and errors

- `GET /` reports whether the API process is running.
- `GET /api/health` returns an API health response; it does not independently prove database health.
- Unknown routes return `404`.
- Validation errors return `400` with a message and field-level errors where provided. Server failures return a generic `500` response.

All `/api` endpoints have a shared rate limit. Registration and login additionally have a limit of 10 attempts per 15 minutes per client IP. Cross-origin browser access is controlled by the server's `CORS_ORIGINS` allowlist.

There is currently no report deletion endpoint.
