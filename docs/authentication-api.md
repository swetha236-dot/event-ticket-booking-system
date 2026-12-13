# Authentication API Documentation

Base path: `/api/auth`

## Endpoints

### Register

- **Method & Path:** `POST /api/auth/register`
- **Access:** Public
- **Request body:** JSON object with exactly:
  - `name`: string, trimmed, 2–80 characters.
  - `email`: valid email, trimmed, maximum 254 characters.
  - `password`: 8–72 characters and no more than 72 UTF-8 bytes.

Public registration always assigns the `user` role. Unknown or protected
properties are rejected.

Returns **HTTP `201 Created`**:

```json
{
  "success": true,
  "data": {
    "token": "<jwt>",
    "user": {
      "id": "<user-id>",
      "name": "Alex Customer",
      "email": "alex@example.com",
      "role": "user"
    }
  }
}
```

### Login

- **Method & Path:** `POST /api/auth/login`
- **Access:** Public
- **Request body:** JSON object with exactly:
  - `email`: valid email, trimmed, maximum 254 characters.
  - `password`: non-empty string, maximum 72 characters.

Returns **HTTP `200 OK`** with the same `{ success, data: { token, user } }`
envelope. Invalid credentials return **HTTP `401 Unauthorized`** with a generic
message.

### Current user

- **Method & Path:** `GET /api/auth/me`
- **Access:** Authenticated user
- **Header:** `Authorization: Bearer <jwt>`

Returns **HTTP `200 OK`** with `{ "success": true, "data": { "user": ... } }`.
Missing, invalid, or expired tokens return **HTTP `401 Unauthorized`**. A valid
token whose user no longer exists returns **HTTP `404 Not Found`**.

## Security notes

- Passwords are stored as bcrypt hashes and are not included in public user
  responses.
- JWTs are signed with HS256, include the user ID and role, and expire after
  `JWT_EXPIRES_IN` (default `1h`).
- No refresh-token or server-side logout endpoint is provided. The frontend
  stores the access token in session storage and clears it on sign-out.
- Public registration does not create administrator accounts. Administrator
  provisioning must be performed through a trusted operator process.
