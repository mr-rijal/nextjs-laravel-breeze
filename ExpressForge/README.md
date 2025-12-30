# ExpressForge

A Laravel-inspired Node.js framework that provides an elegant, expressive syntax while maintaining the performance and flexibility of Express.js.

## Features

- 🚀 **Laravel-like Developer Experience** - Familiar patterns and conventions
- ⚡ **High Performance** - Built on Express.js for sub-100ms response times
- 🔒 **Type-Safe** - TypeScript-first development
- 🗄️ **Eloquent-like ORM** - Prisma-based with Active Record pattern
- ✅ **Robust Validation** - Zod-based schema validation
- 🔐 **Authentication** - JWT and session-based auth out of the box
- 📦 **Monorepo** - Modular architecture with independent packages
- 🛠️ **Developer Tools** - Collection utilities, helpers, and logging

## Installation

```bash
# Install dependencies
pnpm install

# Build all packages
pnpm build

# Run tests
pnpm test
```

## Quick Start

```typescript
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

## Packages

- **@expressforge/core** - Core framework (Application, Router, Controller, etc.)
- **@expressforge/database** - Database integration with Prisma and Model base class
- **@expressforge/validation** - Zod-based validation system
- **@expressforge/auth** - JWT authentication and password hashing
- **@expressforge/support** - Utility functions (Collection, Helpers, Logger, Env)

## Documentation

- [Quick Start Guide](./QUICKSTART.md) - Get started quickly
- [Setup Instructions](./SETUP.md) - Detailed setup guide
- [Project Status](./PROJECT_STATUS.md) - Current features and roadmap
- [Contributing](./CONTRIBUTING.md) - How to contribute

## Examples

See the [examples](./examples) directory for example applications.

## License

MIT - See [LICENSE](./LICENSE) file
