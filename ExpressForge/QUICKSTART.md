# ExpressForge Quick Start Guide

## Installation

```bash
# Install dependencies
pnpm install

# Build all packages
pnpm build
```

## Basic Usage

### 1. Create a Simple Server

```typescript
// src/server.ts
import { Application } from '@expressforge/core'
import { Route } from '@expressforge/core'
import express from 'express'

const app = new Application()

// Use Express middleware
app.use(express.json())

// Define routes
Route.get('/', (req, res) => {
  res.json({ message: 'Hello from ExpressForge!' })
})

// Register routes
app.app.use(app.router().router)

// Boot and start
await app.boot()
app.listen(3000, () => {
  console.log('Server running on http://localhost:3000')
})
```

### 2. Using Controllers

```typescript
// app/Controllers/UserController.ts
import { Controller } from '@expressforge/core'
import type { Request, Response } from '@expressforge/core'

export class UserController extends Controller {
  async index(req: Request, res: Response) {
    return this.success({ users: [] }, 'Users retrieved successfully')
  }

  async store(req: Request, res: Response) {
    const request = this.request(req)
    const data = request.body
    
    // Create user logic here
    return this.created({ user: data }, 'User created successfully')
  }
}

// routes/api.ts
import { Route } from '@expressforge/core'
import { UserController } from '../app/Controllers/UserController'
import { Container } from '@expressforge/core'

// Register controller in container
Container.bind('UserController', () => new UserController())

// Define routes
Route.resource('/api/users', 'UserController@')
```

### 3. Using Models

```typescript
// app/Models/User.ts
import { Model } from '@expressforge/database'

export class User extends Model {
  protected static tableName = 'users'
  protected static primaryKey = 'id'

  // Accessor
  get fullName() {
    return `${this.get('firstName')} ${this.get('lastName')}`
  }

  // Mutator (in beforeCreate hook)
  protected async beforeCreate() {
    // Hash password if needed
  }
}

// Usage
const user = await User.create({
  email: 'user@example.com',
  firstName: 'John',
  lastName: 'Doe'
})

const users = await User.all()
const userById = await User.find(1)
```

### 4. Request Validation

```typescript
// app/Validators/CreateUserValidator.ts
import { z } from '@expressforge/validation'

export const CreateUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
})

// In Controller
async store(req: Request, res: Response) {
  const request = this.request(req)
  
  try {
    const validated = await request.validate(CreateUserSchema)
    const user = await User.create(validated)
    return this.created({ user })
  } catch (error) {
    if (error.name === 'ValidationError') {
      return this.validationError(error.errors)
    }
    throw error
  }
}
```

### 5. Authentication

```typescript
// Using JWT
import { Auth, Hash } from '@expressforge/auth'

// Login
const token = await Auth.attempt({
  email: 'user@example.com',
  password: 'password123'
}, async (email) => {
  // Load user from database
  return await User.where('email', email).first()
})

// Using middleware
import { Authenticate } from '@expressforge/auth'
import { Router } from '@expressforge/core'

const router = Router.getInstance()
router.middleware('auth', new Authenticate())

Route.group({ middleware: ['auth'] }, () => {
  Route.get('/api/profile', ProfileController, 'show')
})
```

### 6. Route Groups

```typescript
Route.group({ prefix: '/api/v1' }, () => {
  Route.group({ middleware: ['auth'] }, () => {
    Route.resource('/users', UserController)
    Route.resource('/posts', PostController)
  })
  
  Route.post('/login', AuthController, 'login')
  Route.post('/register', AuthController, 'register')
})
```

## Project Structure

```
my-app/
├── app/
│   ├── Controllers/
│   ├── Models/
│   ├── Services/
│   ├── Middleware/
│   └── Validators/
├── routes/
│   ├── api.ts
│   └── web.ts
├── config/
├── src/
│   └── server.ts
└── package.json
```

## Next Steps

- Read the [complete documentation](./docs)
- Check out [examples](./examples)
- See [PROJECT_STATUS.md](./PROJECT_STATUS.md) for current features
- Read [CONTRIBUTING.md](./CONTRIBUTING.md) to contribute

