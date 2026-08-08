const postProperties = {
  id: { type: 'string', format: 'uuid', example: '11111111-1111-4111-8111-111111111111' },
  title: { type: 'string', example: 'Building REST APIs with Express' },
  excerpt: { type: 'string', example: 'A practical introduction to clean REST API design.' },
  content: { type: 'string', example: 'Express makes it straightforward to build modular REST APIs using routers and middleware.' },
  tags: { type: 'array', items: { type: 'string' }, example: ['nodejs', 'express'] },
  status: { type: 'string', enum: ['draft', 'published'], example: 'published' },
  author: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      name: { type: 'string', example: 'API Learner' }
    }
  },
  createdAt: { type: 'string', format: 'date-time' },
  updatedAt: { type: 'string', format: 'date-time' }
};

const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'DevBlog API',
    version: '1.0.0',
    description: 'RESTful blogging API with JWT authentication, post and comment CRUD, validation, logging and consistent error handling.'
  },
  servers: [
    { url: 'http://localhost:3000', description: 'Local development' }
  ],
  tags: [
    { name: 'System', description: 'Health and discovery endpoints' },
    { name: 'Authentication', description: 'Register, login and current-user endpoints' },
    { name: 'Posts', description: 'Blog post CRUD, search and pagination' },
    { name: 'Comments', description: 'Nested post comments and comment management' }
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string', example: 'API Learner' },
          email: { type: 'string', format: 'email', example: 'learner@example.com' },
          role: { type: 'string', example: 'user' },
          createdAt: { type: 'string', format: 'date-time' }
        }
      },
      Post: { type: 'object', properties: postProperties },
      Comment: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          postId: { type: 'string', format: 'uuid' },
          content: { type: 'string', example: 'This explanation was useful.' },
          author: { type: 'object', properties: { id: { type: 'string' }, name: { type: 'string' } } },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' }
        }
      },
      PostInput: {
        type: 'object',
        required: ['title', 'content'],
        properties: {
          title: postProperties.title,
          content: postProperties.content,
          excerpt: postProperties.excerpt,
          tags: postProperties.tags,
          status: postProperties.status
        }
      },
      Error: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: {
            type: 'object',
            properties: {
              code: { type: 'string', example: 'VALIDATION_ERROR' },
              message: { type: 'string', example: 'Request validation failed.' },
              details: { type: 'array', items: { type: 'object' } }
            }
          },
          requestId: { type: 'string', format: 'uuid' }
        }
      }
    },
    responses: {
      Unauthorized: {
        description: 'Authentication is missing, invalid or expired.',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } }
      },
      ValidationError: {
        description: 'The request did not satisfy validation rules.',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } }
      },
      NotFound: {
        description: 'The requested resource does not exist.',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } }
      }
    }
  },
  paths: {
    '/': {
      get: {
        tags: ['System'],
        summary: 'Discover the API',
        responses: { 200: { description: 'API name, version and documentation URL' } }
      }
    },
    '/api/health': {
      get: {
        tags: ['System'],
        summary: 'Check service health',
        responses: { 200: { description: 'Service is available' } }
      }
    },
    '/api/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Register a user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', example: 'API Learner' },
                  email: { type: 'string', format: 'email', example: 'learner@example.com' },
                  password: { type: 'string', format: 'password', example: 'SecurePass123' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'User and JWT token created' },
          409: { description: 'Email already registered' },
          422: { $ref: '#/components/responses/ValidationError' }
        }
      }
    },
    '/api/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Log in and receive a JWT',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'learner@example.com' },
                  password: { type: 'string', format: 'password', example: 'SecurePass123' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'User and JWT token returned' },
          401: { $ref: '#/components/responses/Unauthorized' },
          422: { $ref: '#/components/responses/ValidationError' }
        }
      }
    },
    '/api/auth/me': {
      get: {
        tags: ['Authentication'],
        summary: 'Return the authenticated user',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Authenticated user profile' },
          401: { $ref: '#/components/responses/Unauthorized' }
        }
      }
    },
    '/api/posts': {
      get: {
        tags: ['Posts'],
        summary: 'List visible posts',
        description: 'Returns published posts and, when authenticated, the current user\'s drafts.',
        parameters: [
          { in: 'query', name: 'page', schema: { type: 'integer', minimum: 1, default: 1 } },
          { in: 'query', name: 'limit', schema: { type: 'integer', minimum: 1, maximum: 50, default: 10 } },
          { in: 'query', name: 'search', schema: { type: 'string' } },
          { in: 'query', name: 'status', schema: { type: 'string', enum: ['draft', 'published'] } },
          { in: 'query', name: 'sort', schema: { type: 'string', enum: ['newest', 'oldest', 'title'] } }
        ],
        responses: {
          200: {
            description: 'Paginated post list',
            content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, data: { type: 'array', items: { $ref: '#/components/schemas/Post' } }, meta: { type: 'object' } } } } }
          },
          422: { $ref: '#/components/responses/ValidationError' }
        }
      },
      post: {
        tags: ['Posts'],
        summary: 'Create a post',
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/PostInput' } } } },
        responses: {
          201: { description: 'Post created' },
          401: { $ref: '#/components/responses/Unauthorized' },
          422: { $ref: '#/components/responses/ValidationError' }
        }
      }
    },
    '/api/posts/{id}': {
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string', format: 'uuid' } }],
      get: {
        tags: ['Posts'],
        summary: 'Get a post and its comments',
        responses: { 200: { description: 'Post details' }, 404: { $ref: '#/components/responses/NotFound' } }
      },
      put: {
        tags: ['Posts'],
        summary: 'Update an owned post',
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/PostInput' } } } },
        responses: { 200: { description: 'Post updated' }, 401: { $ref: '#/components/responses/Unauthorized' }, 403: { description: 'Not the author' }, 404: { $ref: '#/components/responses/NotFound' } }
      },
      delete: {
        tags: ['Posts'],
        summary: 'Delete an owned post',
        security: [{ bearerAuth: [] }],
        responses: { 204: { description: 'Post deleted' }, 401: { $ref: '#/components/responses/Unauthorized' }, 403: { description: 'Not the author' }, 404: { $ref: '#/components/responses/NotFound' } }
      }
    },
    '/api/posts/{postId}/comments': {
      parameters: [{ in: 'path', name: 'postId', required: true, schema: { type: 'string', format: 'uuid' } }],
      get: {
        tags: ['Comments'],
        summary: 'List comments for a post',
        responses: { 200: { description: 'Comment list' }, 404: { $ref: '#/components/responses/NotFound' } }
      },
      post: {
        tags: ['Comments'],
        summary: 'Comment on a post',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['content'], properties: { content: { type: 'string', example: 'Helpful article!' } } } } }
        },
        responses: { 201: { description: 'Comment created' }, 401: { $ref: '#/components/responses/Unauthorized' }, 404: { $ref: '#/components/responses/NotFound' } }
      }
    },
    '/api/comments/{id}': {
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string', format: 'uuid' } }],
      put: {
        tags: ['Comments'],
        summary: 'Update an owned comment',
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['content'], properties: { content: { type: 'string' } } } } } },
        responses: { 200: { description: 'Comment updated' }, 401: { $ref: '#/components/responses/Unauthorized' }, 403: { description: 'Not the author' }, 404: { $ref: '#/components/responses/NotFound' } }
      },
      delete: {
        tags: ['Comments'],
        summary: 'Delete an owned comment',
        security: [{ bearerAuth: [] }],
        responses: { 204: { description: 'Comment deleted' }, 401: { $ref: '#/components/responses/Unauthorized' }, 403: { description: 'Not the author' }, 404: { $ref: '#/components/responses/NotFound' } }
      }
    }
  }
};

module.exports = openapi;
