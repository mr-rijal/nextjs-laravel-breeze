# Examples

This document provides practical examples of using ExpressForge in various scenarios.

## Table of Contents

- [Basic CRUD API](#basic-crud-api)
- [Authentication Flow](#authentication-flow)
- [File Upload](#file-upload)
- [Pagination](#pagination)
- [Error Handling](#error-handling)
- [Service Pattern](#service-pattern)

## Basic CRUD API

Complete example of a CRUD API for users.

### Model

```typescript
// app/Models/User.ts
import { Model } from '@expressforge/database'
import { Hash } from '@expressforge/auth'

export class User extends Model {
  protected static tableName = 'users'
  protected static primaryKey = 'id'

  protected async beforeCreate() {
    if (this.get('password')) {
      this.set('password', await Hash.make(this.get('password')))
    }
  }
}
```

### Validator

```typescript
// app/Validators/CreateUserValidator.ts
import { z } from '@expressforge/validation'

export const CreateUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name is required')
})

export const UpdateUserSchema = CreateUserSchema.partial()
```

### Controller

```typescript
// app/Controllers/UserController.ts
import { Controller } from '@expressforge/core'
import type { Request, Response } from '@expressforge/core'
import { User } from '../Models/User'
import { CreateUserSchema, UpdateUserSchema } from '../Validators/CreateUserValidator'

export class UserController extends Controller {
  async index(req: Request, res: Response) {
    const request = this.request(req)
    const page = parseInt(request.query.page || '1')
    const perPage = parseInt(request.query.perPage || '15')

    const result = await User.paginate(page, perPage)
    return this.success(result)
  }

  async store(req: Request, res: Response) {
    const request = this.request(req)
    
    try {
      const validated = await request.validate(CreateUserSchema)
      
      // Check if email exists
      const existing = await User.where('email', validated.email).first()
      if (existing) {
        return this.error('Email already registered', 409)
      }
      
      const user = await User.create(validated)
      return this.created({ user }, 'User created successfully')
    } catch (error: any) {
      if (error.name === 'ValidationError') {
        return this.validationError(error.errors)
      }
      throw error
    }
  }

  async show(req: Request, res: Response) {
    const request = this.request(req)
    const id = request.params.id
    
    try {
      const user = await User.findOrFail(id)
      return this.success({ user })
    } catch (error: any) {
      return this.notFound('User not found')
    }
  }

  async update(req: Request, res: Response) {
    const request = this.request(req)
    const id = request.params.id
    
    try {
      const validated = await request.validate(UpdateUserSchema)
      const user = await User.findOrFail(id)
      
      await user.update(validated)
      return this.success({ user }, 'User updated successfully')
    } catch (error: any) {
      if (error.name === 'ValidationError') {
        return this.validationError(error.errors)
      }
      if (error.message.includes('not found')) {
        return this.notFound('User not found')
      }
      throw error
    }
  }

  async destroy(req: Request, res: Response) {
    const request = this.request(req)
    const id = request.params.id
    
    try {
      const user = await User.findOrFail(id)
      await user.delete()
      return this.success(null, 'User deleted successfully')
    } catch (error: any) {
      if (error.message.includes('not found')) {
        return this.notFound('User not found')
      }
      throw error
    }
  }
}
```

### Routes

```typescript
// routes/api.ts
import { Route } from '@expressforge/core'
import { Container } from '@expressforge/core'
import { UserController } from '../app/Controllers/UserController'

// Register controller
Container.bind('UserController', () => new UserController())

// Define routes
Route.group({ prefix: '/api' }, () => {
  Route.resource('/users', 'UserController@')
})
```

## Authentication Flow

Complete authentication implementation.

### Auth Controller

```typescript
// app/Controllers/AuthController.ts
import { Controller } from '@expressforge/core'
import type { Request, Response } from '@expressforge/core'
import { Auth, Hash } from '@expressforge/auth'
import { User } from '../Models/User'
import { z } from '@expressforge/validation'

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2)
})

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string()
})

export class AuthController extends Controller {
  async register(req: Request, res: Response) {
    const request = this.request(req)
    
    try {
      const validated = await request.validate(RegisterSchema)
      
      const existing = await User.where('email', validated.email).first()
      if (existing) {
        return this.error('Email already registered', 409)
      }
      
      const user = await User.create(validated)
      const token = Auth.login(user)
      
      return this.created({ user, token }, 'Registration successful')
    } catch (error: any) {
      if (error.name === 'ValidationError') {
        return this.validationError(error.errors)
      }
      throw error
    }
  }

  async login(req: Request, res: Response) {
    const request = this.request(req)
    
    try {
      const { email, password } = await request.validate(LoginSchema)
      
      const token = await Auth.attempt(
        { email, password },
        async (email) => {
          return await User.where('email', email).first()
        }
      )
      
      if (!token) {
        return this.error('Invalid credentials', 401)
      }
      
      return this.success({
        token,
        user: Auth.user()
      }, 'Login successful')
    } catch (error: any) {
      if (error.name === 'ValidationError') {
        return this.validationError(error.errors)
      }
      throw error
    }
  }

  async logout(req: Request, res: Response) {
    Auth.logout()
    return this.success(null, 'Logged out successfully')
  }

  async me(req: Request, res: Response) {
    const user = Auth.user()
    if (!user) {
      return this.unauthorized()
    }
    return this.success({ user })
  }
}
```

### Routes

```typescript
// routes/api.ts
import { Route } from '@expressforge/core'
import { Container } from '@expressforge/core'
import { Authenticate } from '@expressforge/auth'
import { Router } from '@expressforge/core'
import { AuthController } from '../app/Controllers/AuthController'

// Register middleware
const router = Router.getInstance()
router.middleware('auth', new Authenticate())

// Register controller
Container.bind('AuthController', () => new AuthController())

// Public routes
Route.post('/api/auth/register', 'AuthController@register')
Route.post('/api/auth/login', 'AuthController@login')

// Protected routes
Route.group({ middleware: ['auth'] }, () => {
  Route.get('/api/auth/me', 'AuthController@me')
  Route.post('/api/auth/logout', 'AuthController@logout')
})
```

## File Upload

Example of handling file uploads.

### Controller

```typescript
// app/Controllers/FileController.ts
import { Controller } from '@expressforge/core'
import type { Request, Response } from '@expressforge/core'
import multer from 'multer'
import path from 'path'
import fs from 'fs'

const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
})

export class FileController extends Controller {
  async upload(req: Request, res: Response) {
    const request = this.request(req)
    const file = request.file('file')
    
    if (!file) {
      return this.error('No file uploaded', 400)
    }
    
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif']
    if (!allowedTypes.includes(file.mimetype)) {
      return this.error('Invalid file type', 400)
    }
    
    // Process file
    const filename = `${Date.now()}-${file.originalname}`
    const filepath = path.join('uploads', filename)
    
    fs.renameSync(file.path, filepath)
    
    return this.success({
      filename,
      path: filepath,
      size: file.size,
      mimetype: file.mimetype
    }, 'File uploaded successfully')
  }
}
```

## Pagination

Advanced pagination example.

### Controller

```typescript
export class PostController extends Controller {
  async index(req: Request, res: Response) {
    const request = this.request(req)
    const page = Math.max(1, parseInt(request.query.page || '1'))
    const perPage = Math.min(50, Math.max(1, parseInt(request.query.perPage || '15')))
    
    const result = await Post.paginate(page, perPage)
    
    return this.success({
      data: result.data,
      pagination: {
        currentPage: result.currentPage,
        perPage: result.perPage,
        total: result.total,
        lastPage: result.lastPage,
        from: result.from,
        to: result.to
      }
    })
  }
}
```

## Error Handling

Global error handling example.

### Error Handler Middleware

```typescript
// app/Middleware/ErrorHandler.ts
import { Middleware } from '@expressforge/core'
import type { Request, Response, NextFunction } from '@expressforge/core'

export class ErrorHandler implements Middleware {
  async handle(request: Request, response: Response, next: NextFunction) {
    try {
      await next()
    } catch (error: any) {
      // Validation errors
      if (error.name === 'ValidationError') {
        return response.status(422).json({
          success: false,
          message: 'Validation failed',
          errors: error.errors
        })
      }
      
      // Not found errors
      if (error.message?.includes('not found')) {
        return response.status(404).json({
          success: false,
          message: error.message || 'Resource not found'
        })
      }
      
      // Default error
      console.error(error)
      return response.status(500).json({
        success: false,
        message: 'Internal server error'
      })
    }
  }
}
```

## Service Pattern

Using services to separate business logic.

### Service

```typescript
// app/Services/UserService.ts
import { User } from '../Models/User'
import { Hash } from '@expressforge/auth'

export class UserService {
  async createUser(data: { email: string; password: string; name: string }) {
    // Check if user exists
    const existing = await User.where('email', data.email).first()
    if (existing) {
      throw new Error('Email already registered')
    }
    
    // Create user
    const user = await User.create(data)
    
    // Send welcome email (example)
    // await this.sendWelcomeEmail(user)
    
    return user
  }
  
  async updateUser(id: string | number, data: Partial<{ name: string; email: string }>) {
    const user = await User.findOrFail(id)
    await user.update(data)
    return user
  }
  
  async deleteUser(id: string | number) {
    const user = await User.findOrFail(id)
    await user.delete()
    return true
  }
}
```

### Controller Using Service

```typescript
// app/Controllers/UserController.ts
import { Controller } from '@expressforge/core'
import { Container } from '@expressforge/core'
import { UserService } from '../Services/UserService'

export class UserController extends Controller {
  private userService: UserService
  
  constructor() {
    super()
    this.userService = Container.resolve<UserService>('UserService')
  }
  
  async store(req: Request, res: Response) {
    try {
      const request = this.request(req)
      const validated = await request.validate(CreateUserSchema)
      
      const user = await this.userService.createUser(validated)
      return this.created({ user })
    } catch (error: any) {
      if (error.message === 'Email already registered') {
        return this.error(error.message, 409)
      }
      throw error
    }
  }
}
```

### Register Service

```typescript
// app/Providers/AppServiceProvider.ts
import { ServiceProvider } from '@expressforge/core'
import { UserService } from '../Services/UserService'

export class AppServiceProvider extends ServiceProvider {
  register() {
    this.app.bind('UserService', () => new UserService())
  }
}
```

