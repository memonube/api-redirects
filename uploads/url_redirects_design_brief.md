# Design Brief — URL Redirects API Documentation Page

## Referencia visual

Replicar el estilo y estructura de:
https://tiendanube.github.io/api-documentation/next/resources/abandoned-checkout

---

## Metadata del recurso

- **Nombre del recurso:** URL Redirects
- **Versión:** `unstable` (aparece en el selector de versiones junto a `2025-03` y `v1`)
- **Ruta base:** `https://api.tiendanube.com/unstable/{store_id}/url_redirects`

---

## Introducción del recurso

El recurso `url_redirects` permite gestionar de forma programática los redirects de URL de una tienda. Estos redirects son equivalentes a los que se administran manualmente en el panel de administración en **Preferencias → Avanzado → SEO Redirects**, y permiten redirigir URLs antiguas hacia nuevas sin perder posicionamiento en buscadores.

> ⚠️ Este endpoint es **unstable/experimental**. La estructura de respuesta y la URL base pueden cambiar antes de alcanzar una versión estable.

---

## Scopes requeridos

| Operación | Scope |
|-----------|-------|
| `GET` (listar / obtener uno) | `read_content` |
| `POST`, `DELETE` | `write_content` |

---

## Properties del objeto `url_redirect`

| Propiedad | Tipo | Explicación |
|-----------|------|-------------|
| `id` | integer | Identificador único del redirect |
| `store_id` | integer | ID de la tienda a la que pertenece el redirect |
| `url_old` | string | URL de origen (desde donde se redirige). Se agrega trailing slash automáticamente. |
| `url_new` | string | URL de destino (hacia donde se redirige). Se agrega trailing slash automáticamente. |
| `created_at` | string (ISO 8601) | Fecha y hora de creación |
| `updated_at` | string (ISO 8601) | Fecha y hora de última actualización |

---

## Endpoints

### `GET` /url_redirects

Devuelve todos los redirects de URL configurados en la tienda. Si no hay ninguno, retorna un array vacío `[]`.

**Parámetros:** ninguno

**Códigos de respuesta:**

| Código | Descripción |
|--------|-------------|
| `200 OK` | Array de redirects |
| `500 Internal Server Error` | Error inesperado del servidor |

**Ejemplo de respuesta (200):**
```json
[
  {
    "id": 1341651,
    "store_id": 7309149,
    "url_old": "/productos-antiguos/",
    "url_new": "/productos/",
    "created_at": "2026-05-16T04:49:12.000000Z",
    "updated_at": "2026-05-16T04:49:12.000000Z"
  },
  {
    "id": 1341652,
    "store_id": 7309149,
    "url_old": "/blog-viejo/",
    "url_new": "/blog/",
    "created_at": "2026-05-16T04:49:12.000000Z",
    "updated_at": "2026-05-16T04:49:12.000000Z"
  }
]
```

---

### `GET` /url_redirects/{id}

Devuelve un único redirect por su ID.

**Parámetros de ruta:**

| Parámetro | Tipo | Requerido | Explicación |
|-----------|------|-----------|-------------|
| `id` | integer | Sí | ID del redirect |

**Códigos de respuesta:**

| Código | Descripción |
|--------|-------------|
| `200 OK` | Objeto del redirect |
| `404 Not Found` | No existe un redirect con ese ID |
| `500 Internal Server Error` | Error inesperado del servidor |

**Ejemplo de respuesta (200):**
```json
{
  "id": 1341651,
  "store_id": 7309149,
  "url_old": "/productos-antiguos/",
  "url_new": "/productos/",
  "created_at": "2026-05-16T04:49:12.000000Z",
  "updated_at": "2026-05-16T04:49:12.000000Z"
}
```

---

### `POST` /url_redirects

Crea un nuevo redirect de URL en la tienda.

**Body (JSON):**

| Parámetro | Tipo | Requerido | Explicación |
|-----------|------|-----------|-------------|
| `url_old` | string | Sí | URL de origen. Debe ser una ruta relativa (ej. `/pagina-antigua`). No se admiten URLs externas. |
| `url_new` | string | Sí | URL de destino. Debe ser una ruta relativa (ej. `/nueva-pagina`). No se admiten URLs externas. |

**Códigos de respuesta:**

| Código | Descripción |
|--------|-------------|
| `201 Created` | Redirect creado exitosamente |
| `400 Bad Request` | Faltan campos requeridos (`url_old` y/o `url_new`) |
| `500 Internal Server Error` | Error inesperado del servidor |

**Ejemplo de request:**
```json
{
  "url_old": "/productos-antiguos",
  "url_new": "/productos"
}
```

**Ejemplo de respuesta (201):**
```json
{
  "id": 1341651,
  "store_id": 7309149,
  "url_old": "/productos-antiguos/",
  "url_new": "/productos/",
  "created_at": "2026-05-16T04:49:12.000000Z",
  "updated_at": "2026-05-16T04:49:12.000000Z"
}
```

---

### `DELETE` /url_redirects/{id}

Elimina permanentemente un redirect. Solo se pueden eliminar redirects que pertenezcan a la propia tienda.

**Parámetros de ruta:**

| Parámetro | Tipo | Requerido | Explicación |
|-----------|------|-----------|-------------|
| `id` | integer | Sí | ID del redirect a eliminar |

**Códigos de respuesta:**

| Código | Descripción |
|--------|-------------|
| `204 No Content` | Eliminado exitosamente. Sin cuerpo en la respuesta. |
| `404 Not Found` | No existe el redirect o pertenece a otra tienda |
| `500 Internal Server Error` | Error inesperado del servidor |

---

## Limitaciones conocidas

| Endpoint | Estado | Notas |
|----------|--------|-------|
| `GET /url_redirects` | ✅ Disponible | |
| `GET /url_redirects/{id}` | ✅ Disponible | |
| `POST /url_redirects` | ✅ Disponible | |
| `DELETE /url_redirects/{id}` | ✅ Disponible | |
| `PUT /url_redirects/{id}` | ⚠️ No disponible | Retorna `405 Method Not Allowed`. Para actualizar un redirect, eliminarlo y recrearlo. |

### Restricciones de URL

- Ambas URLs (`url_old` y `url_new`) deben ser **rutas relativas** dentro de la tienda (ej. `/mi-pagina`).
- Las URLs externas (ej. `https://ejemplo.com`) **no son soportadas** — la API las trunca silenciosamente a `//` sin retornar error.
- La API agrega trailing slash automáticamente a ambas URLs.

---

## Autenticación

Todas las requests requieren un access token OAuth válido:

```
Authentication: bearer {access_token}
```

---

## Ejemplo completo (cURL)

```bash
# Listar todos los redirects
curl "https://api.tiendanube.com/unstable/{store_id}/url_redirects" \
  -H "Authentication: bearer {access_token}"

# Obtener un redirect específico
curl "https://api.tiendanube.com/unstable/{store_id}/url_redirects/{id}" \
  -H "Authentication: bearer {access_token}"

# Crear un redirect
curl -X POST "https://api.tiendanube.com/unstable/{store_id}/url_redirects" \
  -H "Authentication: bearer {access_token}" \
  -H "Content-Type: application/json" \
  -d '{"url_old": "/pagina-antigua", "url_new": "/pagina-nueva"}'

# Eliminar un redirect
curl -X DELETE "https://api.tiendanube.com/unstable/{store_id}/url_redirects/{id}" \
  -H "Authentication: bearer {access_token}"
```

---

## Notas para el diseño

- El selector de versiones debe mostrar `unstable` como versión activa de esta página.
- Incluir un banner/callout de advertencia indicando que el endpoint es experimental.
- La sección de limitaciones es importante — resaltarla visualmente (callout o tabla con íconos).
- Los ejemplos JSON son datos reales obtenidos de pruebas contra la API en producción.
- Seguir el mismo orden de secciones que el resto de recursos: Introducción → Scopes → Properties → Endpoints → Limitaciones → Ejemplos.
