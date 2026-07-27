# URL Redirects API

Manage your store's URL redirects programmatically. This resource lets you create, read, and delete 301 redirects — the same redirects available in your store's admin under **Preferences → Advanced → SEO Redirects**.

> **Status:** This endpoint is currently **unstable/experimental**. The response structure and base URL may change before reaching a stable version.

---

## Base URL

```
https://api.tiendanube.com/unstable/{store_id}/url_redirects
```

---

## Authentication

All requests require a valid OAuth access token in the `Authentication` header.

```
Authentication: bearer {access_token}
```

### Required scopes

| Operation | Scope |
|-----------|-------|
| List / Get | `read_content` |
| Create / Delete | `write_content` |

---

## The redirect object

| Field | Type | Description |
|-------|------|-------------|
| `id` | integer | Unique identifier of the redirect |
| `store_id` | integer | ID of the store this redirect belongs to |
| `url_old` | string | Source URL (redirected from). Trailing slash is added automatically. |
| `url_new` | string | Destination URL (redirected to). Trailing slash is added automatically. |
| `created_at` | string (ISO 8601) | Creation timestamp |
| `updated_at` | string (ISO 8601) | Last update timestamp |

**Example:**
```json
{
  "id": 1341649,
  "store_id": 7309149,
  "url_old": "/old-products/",
  "url_new": "/new-products/",
  "created_at": "2026-05-16T04:46:18.000000Z",
  "updated_at": "2026-05-16T04:46:18.000000Z"
}
```

---

## Endpoints

### List all redirects

```
GET /url_redirects
```

Returns all URL redirects configured for the store. Returns an empty array `[]` if none exist.

#### Response

**200 OK**
```json
[
  {
    "id": 1341649,
    "store_id": 7309149,
    "url_old": "/old-products/",
    "url_new": "/new-products/",
    "created_at": "2026-05-16T04:46:18.000000Z",
    "updated_at": "2026-05-16T04:46:18.000000Z"
  }
]
```

---

### Get a redirect

```
GET /url_redirects/{id}
```

Returns a single redirect by its ID.

#### Path parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | integer | Yes | The redirect ID |

#### Response

**200 OK**
```json
{
  "id": 1341649,
  "store_id": 7309149,
  "url_old": "/old-products/",
  "url_new": "/new-products/",
  "created_at": "2026-05-16T04:46:18.000000Z",
  "updated_at": "2026-05-16T04:46:18.000000Z"
}
```

**404 Not Found** — The redirect does not exist.

---

### Create a redirect

```
POST /url_redirects
```

Creates a new URL redirect for the store.

#### Request body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `url_old` | string | Yes | Source URL to redirect from |
| `url_new` | string | Yes | Destination URL to redirect to |

**Example:**
```json
{
  "url_old": "/old-products",
  "url_new": "/new-products"
}
```

#### Response

**201 Created**
```json
{
  "id": 1341649,
  "store_id": 7309149,
  "url_old": "/old-products/",
  "url_new": "/new-products/",
  "created_at": "2026-05-16T04:46:18.000000Z",
  "updated_at": "2026-05-16T04:46:18.000000Z"
}
```

**400 Bad Request** — Missing required fields (`url_old` and/or `url_new`).

---

### Delete a redirect

```
DELETE /url_redirects/{id}
```

Permanently deletes a redirect. You can only delete redirects that belong to your own store.

#### Path parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | integer | Yes | The redirect ID to delete |

#### Response

**204 No Content** — The redirect was deleted successfully. No body is returned.

**404 Not Found** — The redirect does not exist or belongs to a different store.

---

## Known limitations

| Endpoint | Status | Notes |
|----------|--------|-------|
| `GET /url_redirects` | ✅ Available | |
| `GET /url_redirects/{id}` | ✅ Available | |
| `POST /url_redirects` | ✅ Available | |
| `DELETE /url_redirects/{id}` | ✅ Available | |
| `PUT /url_redirects/{id}` | ⚠️ Not available | Returns `405 Method Not Allowed`. To update a redirect, delete it and create a new one. |

### URL restrictions

- `url_old` must be a relative path within the store (e.g. `/old-page`). External URLs are not supported.
- `url_new` must also be a relative path. External URLs (e.g. `https://example.com`) are silently truncated to `//` and will not work as intended.
- Both URLs get a trailing slash added automatically.

---

## Error reference

| Status | Meaning |
|--------|---------|
| `400 Bad Request` | Missing required fields in the request body |
| `404 Not Found` | The requested redirect does not exist |
| `405 Method Not Allowed` | The HTTP method is not supported for this endpoint |
| `429 Too Many Requests` | Rate limit exceeded — see [Rate limiting](#rate-limiting) |
| `500 Internal Server Error` | Unexpected server error |

---

## Rate limiting

This endpoint is subject to the global API rate limit, which applies a
**leaky bucket** algorithm shared across all API resources per
`(store, app)` pair.

- **Bucket size:** `40` requests
- **Leak rate:** `2` requests per second
- **Burst:** up to `40` requests, then sustained `2` req/s

Every response includes these headers so clients can pace themselves:

| Header | Description |
|--------|-------------|
| `x-rate-limit-limit` | Total requests that can fit in the bucket (`40`) |
| `x-rate-limit-remaining` | Remaining requests before the bucket is full |
| `x-rate-limit-reset` | Milliseconds until the bucket is completely empty |

> **Note:** the `429` response does **not** include a `Retry-After` header.
> Read `x-rate-limit-reset` (milliseconds) to compute the backoff duration.

---

## Example: Full workflow

```bash
# 1. Create a redirect
curl -X POST "https://api.tiendanube.com/unstable/{store_id}/url_redirects" \
  -H "Authentication: bearer {access_token}" \
  -H "Content-Type: application/json" \
  -d '{"url_old": "/old-page", "url_new": "/new-page"}'

# 2. List all redirects
curl "https://api.tiendanube.com/unstable/{store_id}/url_redirects" \
  -H "Authentication: bearer {access_token}"

# 3. Get a specific redirect
curl "https://api.tiendanube.com/unstable/{store_id}/url_redirects/{id}" \
  -H "Authentication: bearer {access_token}"

# 4. Delete a redirect
curl -X DELETE "https://api.tiendanube.com/unstable/{store_id}/url_redirects/{id}" \
  -H "Authentication: bearer {access_token}"
```
