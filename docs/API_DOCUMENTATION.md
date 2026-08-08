# DevBlog API Documentation

Base URL for local development: `http://localhost:3000`

Content type: `application/json`

Protected endpoints require:

```http
Authorization: Bearer <jwt-token>
```

## Authentication

### Register a user

`POST /api/auth/register`

```json
{
  "name": "API Learner",
  "email": "learner@example.com",
  "password": "SecurePass123"
}
```

Returns HTTP 201 with a public user object and JWT token. Passwords require 8 to 72 characters, an uppercase letter, a lowercase letter and a number.

### Login

`POST /api/auth/login`

```json
{
  "email": "learner@example.com",
  "password": "SecurePass123"
}
```

Returns HTTP 200 with the user and a new JWT token. Incorrect credentials return HTTP 401 without revealing whether the email exists.

### Current user

`GET /api/auth/me`

Requires Bearer authentication and returns the current public user profile.

## Posts

### List posts

`GET /api/posts`

Query parameters:

| Parameter | Type | Rules | Example |
|---|---|---|---|
| `page` | Integer | Minimum 1 | `1` |
| `limit` | Integer | 1 to 50 | `10` |
| `search` | String | Maximum 100 characters | `express` |
| `status` | Enum | `draft` or `published` | `published` |
| `sort` | Enum | `newest`, `oldest`, `title` | `newest` |

Anonymous requests see published posts. Authenticated requests also see drafts owned by the current user.

### Create a post

`POST /api/posts`

```json
{
  "title": "Building Reliable Express APIs",
  "content": "A detailed article explaining routing, middleware and validation.",
  "excerpt": "A practical guide to API structure.",
  "tags": ["nodejs", "express", "rest"],
  "status": "published"
}
```

Rules:

- Title: 3 to 160 characters
- Content: 10 to 20,000 characters
- Excerpt: optional, maximum 300 characters
- Tags: optional array, maximum 10 tags, 1 to 30 characters each
- Status: optional; defaults to `draft`

### Get a post

`GET /api/posts/:id`

Returns the post plus its comment list. A draft is returned only to its owner.

### Update a post

`PUT /api/posts/:id`

Requires authentication and ownership. Send one or more post fields. The author and timestamps cannot be overwritten by request data.

### Delete a post

`DELETE /api/posts/:id`

Requires authentication and ownership. Returns HTTP 204 and deletes comments belonging to that post.

## Comments

### List comments

`GET /api/posts/:postId/comments`

Returns comments for a visible post.

### Create a comment

`POST /api/posts/:postId/comments`

```json
{
  "content": "The middleware example was useful."
}
```

Authentication is required. Content must contain 2 to 1,000 characters.

### Update a comment

`PUT /api/comments/:id`

```json
{
  "content": "Updated comment content."
}
```

Requires authentication and ownership.

### Delete a comment

`DELETE /api/comments/:id`

Requires authentication and ownership. Returns HTTP 204.

## Success response patterns

Single resource:

```json
{
  "success": true,
  "data": {
    "id": "11111111-1111-4111-8111-111111111111"
  }
}
```

Paginated resource list:

```json
{
  "success": true,
  "data": [],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "totalPages": 0
  }
}
```

## Failure response pattern

```json
{
  "success": false,
  "error": {
    "code": "AUTH_REQUIRED",
    "message": "Authentication is required. Send a Bearer token."
  },
  "requestId": "95d7fe40-5e7e-4bb4-a144-c1dfe0272cf9"
}
```

Use the `requestId` when correlating a client-visible error with a server log entry.
