# Getting Started with ExpressForge

This guide will help you get started with ExpressForge framework.

## Installation

### Prerequisites

- Node.js 20+ (LTS recommended)
- PNPM 8+
- TypeScript 5.3+

### Install ExpressForge

```bash
# In your project directory
pnpm init

# Install core packages
pnpm add @expressforge/core @expressforge/database @expressforge/validation @expressforge/auth @expressforge/support

# Install Express (peer dependency)
pnpm add express

# Install TypeScript and dev dependencies
pnpm add -D typescript @types/node @types/express tsx
```

## Your First Application

### 1. Create Project Structure

```
my-app/
├── src/
│   └── server.ts
├── app/
│   └── Controllers/
├── routes/
│   └── api.ts
├── package.json
└── tsconfig.json
```

### 2. Setup TypeScript

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "node",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"]
}
```

### 3. Create Your Server

Create `src/server.ts`:

```typescript
import { Application } from '@expressforge/core'
import { Route } from '@expressforge/core'
import express from 'express'

const app = new Application()

// Use Express middleware
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Define routes
Route.get('/', (req, res) => {
  res.json({ message: 'Welcome to ExpressForge!' })
})

Route.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Register routes
app.app.use(app.router().router)

// Boot application
await app.boot()

// Start server
app.listen(3000, () => {
  console.log('🚀 Server running on http://localhost:3000')
})
```

### 4. Run Your Application

```bash
# Development mode with hot reload
pnpm add -D tsx
pnpm tsx watch src/server.ts

# Or build and run
pnpm tsc
node dist/server.js
```

## Next Steps

- Read the [Core Module Documentation](./core.md) to learn about routing and controllers
- Check out [Database Module](./database.md) for working with models
- Learn about [Validation](./validation.md) for request validation
- Explore [Authentication](./auth.md) for user authentication

## Common Patterns

### Using Controllers

```typescript
// app/Controllers/UserController.ts
import { Controller } from '@expressforge/core'
import type { Request, Response } from '@expressforge/core'

export class UserController extends Controller {
  async index(req: Request, res: Response) {
    return this.success({ users: [] })
  }
}

// routes/api.ts
import { Route } from '@expressforge/core'
import { Container } from '@expressforge/core'
import { UserController } from '../app/Controllers/UserController'

Container.bind('UserController', () => new UserController())

Route.get('/api/users', 'UserController@index')
```

### Using Route Groups

```typescript
Route.group({ prefix: '/api/v1' }, () => {
  Route.get('/users', UserController, 'index')
  Route.post('/users', UserController, 'store')
})
```

### Using Middleware

```typescript
Route.group({ middleware: ['auth'] }, () => {
  Route.get('/api/profile', ProfileController, 'show')
})
```

## Environment Variables

Create a `.env` file:

```env
NODE_ENV=development
PORT=3000
APP_URL=http://localhost:3000
DATABASE_URL=postgresql://user:password@localhost:5432/mydb
JWT_SECRET=your-secret-key
```

## Troubleshooting

### Module Resolution Errors

Ensure your `tsconfig.json` has proper module resolution:

```json
{
  "compilerOptions": {
    "moduleResolution": "node"
  }
}
```

### Type Errors

Make sure all packages are installed and TypeScript can find type definitions:

```bash
pnpm install
pnpm tsc --noEmit
```

## Resources

- [Quick Start Guide](../QUICKSTART.md)
- [Setup Instructions](../SETUP.md)
- [Examples](../examples)

