# Core Module

The Core module is the foundation of ExpressForge, providing the Application class, routing, controllers, and request/response handling.

## Table of Contents

- [Application](#application)
- [Router](#router)
- [Controller](#controller)
- [Request](#request)
- [Response](#response)
- [Container (DI)](#container-dependency-injection)
- [Service Provider](#service-provider)

## Application

The `Application` class is the main entry point for your ExpressForge application.

### Basic Usage

```typescript
import { Application } from '@expressforge/core'
import express from 'express'

const app = new Application()

// Use Express middleware
app.use(express.json())

// Start server
app.listen(3000, () => {
  console.log('Server running on port 3000')
})
```

### Configuration

```typescript
const app = new Application({
  name: 'MyApp',
  env: 'production',
  port: 3000,
  url: 'https://myapp.com',
  timezone: 'UTC',
  locale: 'en'
})

// Access configuration
const port = app.config<number>('port')
const env = app.config<string>('env')
```

### Loading Configuration Files

```typescript
// config/app.ts
export default {
  name: 'MyApp',
  port: 3000,
  // ...
}

// In your application
app.loadConfig('./config/app')
```

### Service Providers

```typescript
import { ServiceProvider } from '@expressforge/core'

class MyServiceProvider extends ServiceProvider {
  register() {
    // Register services
    this.app.bind('MyService', () => new MyService())
  }

  async boot() {
    // Boot services
  }
}

app.register(MyServiceProvider)
await app.boot()
```

### API Reference

#### `new Application(config?: ApplicationConfig)`

Creates a new Application instance.

#### `app.config<T>(key: string, defaultValue?: T): T`

Gets a configuration value.

#### `app.loadConfig(path: string): this`

Loads configuration from a file.

#### `app.register(provider: ServiceProvider): this`

Registers a service provider.

#### `app.boot(): Promise<this>`

Boots the application and all service providers.

#### `app.use(middleware: Middleware | MiddlewareFunction): this`

Adds middleware to the Express app.

#### `app.loadRoutes(path: string): this`

Loads routes from a file.

#### `app.router(): Router`

Gets the router instance.

#### `app.listen(port?: number, callback?: () => void): Server`

Starts the HTTP server.

#### `app.close(): Promise<void>`

Closes the HTTP server.

## Router

The Router provides a fluent interface for defining routes.

### Basic Routes

```typescript
import { Route } from '@expressforge/core'

Route.get('/users', (req, res) => {
  res.json({ users: [] })
})

Route.post('/users', (req, res) => {
  res.json({ message: 'User created' })
})

Route.put('/users/:id', (req, res) => {
  res.json({ message: 'User updated' })
})

Route.delete('/users/:id', (req, res) => {
  res.json({ message: 'User deleted' })
})
```

### Route Groups

```typescript
Route.group({ prefix: '/api/v1' }, () => {
  Route.get('/users', UserController, 'index')
  Route.post('/users', UserController, 'store')
})

Route.group({ 
  prefix: '/api',
  middleware: ['auth'] 
}, () => {
  Route.get('/profile', ProfileController, 'show')
})
```

### Resource Routes

```typescript
// Creates all CRUD routes
Route.resource('/users', UserController)

// Only specific routes
Route.resource('/users', UserController, {
  only: ['index', 'show', 'store']
})

// Exclude specific routes
Route.resource('/users', UserController, {
  except: ['destroy']
})
```

### Named Routes

```typescript
Route.get('/users/:id', UserController, 'show')
  .name('users.show')
```

### Middleware

```typescript
// Register middleware
const router = Router.getInstance()
router.middleware('auth', new AuthenticateMiddleware())

// Use in routes
Route.get('/protected', 'auth', (req, res) => {
  res.json({ message: 'Protected route' })
})
```

### API Reference

#### `Route.get(path: string, ...handlers: Handler[]): Route`

Defines a GET route.

#### `Route.post(path: string, ...handlers: Handler[]): Route`

Defines a POST route.

#### `Route.put(path: string, ...handlers: Handler[]): Route`

Defines a PUT route.

#### `Route.patch(path: string, ...handlers: Handler[]): Route`

Defines a PATCH route.

#### `Route.delete(path: string, ...handlers: Handler[]): Route`

Defines a DELETE route.

#### `Route.group(options: RouteOptions, callback: () => void): void`

Creates a route group.

#### `Route.resource(path: string, controller: Controller, options?: ResourceOptions): void`

Creates RESTful resource routes.

## Controller

Controllers handle HTTP requests and return responses.

### Creating Controllers

```typescript
import { Controller } from '@expressforge/core'
import type { Request, Response } from '@expressforge/core'

export class UserController extends Controller {
  async index(req: Request, res: Response) {
    const users = await User.all()
    return this.success({ users })
  }

  async store(req: Request, res: Response) {
    const request = this.request(req)
    const data = request.body
    
    const user = await User.create(data)
    return this.created({ user }, 'User created successfully')
  }

  async show(req: Request, res: Response) {
    const request = this.request(req)
    const id = request.params.id
    
    const user = await User.findOrFail(id)
    return this.success({ user })
  }

  async update(req: Request, res: Response) {
    const request = this.request(req)
    const id = request.params.id
    const data = request.body
    
    const user = await User.findOrFail(id)
    await user.update(data)
    return this.success({ user }, 'User updated successfully')
  }

  async destroy(req: Request, res: Response) {
    const request = this.request(req)
    const id = request.params.id
    
    const user = await User.findOrFail(id)
    await user.delete()
    return this.success(null, 'User deleted successfully')
  }
}
```

### Response Helpers

```typescript
// Success response
this.success(data, message?, status?)

// Created response (201)
this.created(data, message?)

// Error response
this.error(message, status?, errors?)

// Not found (404)
this.notFound(message?)

// Unauthorized (401)
this.unauthorized(message?)

// Forbidden (403)
this.forbidden(message?)

// Validation error (422)
this.validationError(errors, message?)

// Redirect
this.redirect(url, status?)

// View (when view engine is configured)
this.view(template, data?)
```

### API Reference

All response helpers return a `Response` instance that can be chained.

## Request

The Request class provides a convenient wrapper around Express requests.

### Accessing Data

```typescript
const request = new Request(req)

// Get all data (body + query + params)
const all = request.all()

// Get specific keys
const data = request.only('name', 'email')

// Get all except specific keys
const filtered = request.except('password')

// Get single value
const email = request.get('email')
const email = request.input('email', 'default@example.com')

// Check if key exists
if (request.has('email')) {
  // ...
}
```

### Validation

```typescript
import { z } from '@expressforge/validation'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
})

try {
  const validated = await request.validate(schema)
  // Use validated data
} catch (error) {
  if (error.name === 'ValidationError') {
    return this.validationError(error.errors)
  }
}
```

### Files

```typescript
const file = request.file('avatar')
if (request.hasFile('avatar')) {
  // Process file
}
```

### Headers and Tokens

```typescript
const contentType = request.header('content-type')
const token = request.bearerToken()
```

### URL Information

```typescript
const url = request.url()
const fullUrl = request.fullUrl()
const path = request.path()
```

### API Reference

#### `request.all(): Record<string, any>`

Gets all input data (body + query + params).

#### `request.only(...keys: string[]): Record<string, any>`

Gets only specified keys.

#### `request.except(...keys: string[]): Record<string, any>`

Gets all data except specified keys.

#### `request.get(key: string, defaultValue?: any): any`

Gets a value by key.

#### `request.input(key: string, defaultValue?: any): any`

Gets input value (checks body first, then query).

#### `request.has(key: string): boolean`

Checks if key exists.

#### `request.validate<T>(schema: any): Promise<T>`

Validates request data against a schema.

#### `request.file(key: string): File | null`

Gets uploaded file.

#### `request.bearerToken(): string | null`

Gets Bearer token from Authorization header.

## Response

The Response class provides helper methods for sending responses.

### Usage

```typescript
import { Response } from '@expressforge/core'

const response = new Response(res)

// JSON response
response.json({ data: 'value' }, 200)

// Success response
response.success({ users: [] }, 'Users retrieved')

// Created response
response.created({ user: {} }, 'User created')

// Error response
response.error('Something went wrong', 500)

// Validation error
response.validationError({
  email: ['Email is required'],
  password: ['Password must be at least 8 characters']
})
```

### API Reference

#### `response.json(data: any, status?: number): this`

Sends JSON response.

#### `response.success(data: any, message?: string, status?: number): this`

Sends success response.

#### `response.created(data: any, message?: string): this`

Sends created response (201).

#### `response.error(message: string, status?: number, errors?: Record<string, string[]>): this`

Sends error response.

#### `response.notFound(message?: string): this`

Sends not found response (404).

#### `response.unauthorized(message?: string): this`

Sends unauthorized response (401).

#### `response.forbidden(message?: string): this`

Sends forbidden response (403).

#### `response.validationError(errors: Record<string, string[]>, message?: string): this`

Sends validation error response (422).

## Container (Dependency Injection)

The Container provides dependency injection capabilities.

### Binding Services

```typescript
import { Container } from '@expressforge/core'

// Simple binding
Container.bind('UserService', () => new UserService())

// Singleton binding
Container.singleton('Cache', () => new RedisCache())

// Instance binding
Container.instance('Config', configObject)
```

### Resolving Services

```typescript
// Resolve service
const userService = Container.resolve<UserService>('UserService')

// Resolve async service
const db = await Container.resolveAsync<Database>('Database')

// Check if bound
if (Container.has('UserService')) {
  // ...
}
```

### API Reference

#### `Container.bind<T>(key: string, factory: () => T): void`

Binds a service (creates new instance each time).

#### `Container.singleton<T>(key: string, factory: () => T): void`

Binds a singleton service.

#### `Container.instance(key: string, instance: any): void`

Binds an existing instance.

#### `Container.resolve<T>(key: string): T`

Resolves a service.

#### `Container.resolveAsync<T>(key: string): Promise<T>`

Resolves an async service.

#### `Container.has(key: string): boolean`

Checks if a service is bound.

## Service Provider

Service Providers are used to register services and boot application components.

### Creating Service Providers

```typescript
import { ServiceProvider } from '@expressforge/core'

export class AppServiceProvider extends ServiceProvider {
  register() {
    // Register services
    this.app.bind('UserService', () => new UserService())
    this.app.singleton('Cache', () => new RedisCache())
  }

  async boot() {
    // Boot services (called after all providers are registered)
    const cache = this.app.resolve('Cache')
    await cache.connect()
  }
}
```

### Registering Providers

```typescript
import { Application } from '@expressforge/core'
import { AppServiceProvider } from './app/Providers/AppServiceProvider'

const app = new Application()
app.register(AppServiceProvider)
await app.boot()
```

## Best Practices

1. **Use Controllers** - Keep route handlers in controllers, not in route files
2. **Use Service Providers** - Register services in service providers
3. **Validate Requests** - Always validate user input
4. **Use TypeScript** - Leverage TypeScript for type safety
5. **Error Handling** - Use response helpers for consistent error responses
6. **Route Groups** - Organize routes using groups
7. **Dependency Injection** - Use Container for managing dependencies

