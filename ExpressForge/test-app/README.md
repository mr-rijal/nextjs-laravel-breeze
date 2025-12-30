# ExpressForge Test Application

A test application to demonstrate ExpressForge framework usage.

## Setup

```bash
# Install dependencies (from root)
pnpm install

# Run in development mode
pnpm --filter expressforge-test-app dev

# Or use forge command
cd test-app
forge serve
```

## Available Commands

```bash
# Generate controller
forge make:controller UserController

# Generate model
forge make:model User

# Generate service
forge make:service UserService

# Generate middleware
forge make:middleware Auth

# Generate validator
forge make:validator CreateUser

# Start dev server
forge serve

# Build for production
forge build
```

## Endpoints

- `GET /` - Welcome message
- `GET /api/health` - Health check

## Project Structure

```
test-app/
├── app/
│   ├── Controllers/
│   ├── Models/
│   ├── Services/
│   ├── Middleware/
│   └── Validators/
├── routes/
│   └── api.ts
├── src/
│   └── server.ts
└── package.json
```

