# Forge CLI Usage

The `forge` command is ExpressForge's command-line tool, similar to Laravel's `artisan`.

## Installation

After building the CLI package:

```bash
# From root
pnpm build

# The forge command will be available in packages/cli/dist/cli.js
```

## Available Commands

### Make Commands

#### Generate Controller

```bash
forge make:controller UserController
forge make:controller Api/UserController
forge make:controller UserController --resource
forge make:controller UserController --api
```

#### Generate Model

```bash
forge make:model User
forge make:model User --migration
```

#### Generate Service

```bash
forge make:service UserService
```

#### Generate Middleware

```bash
forge make:middleware Authenticate
```

#### Generate Validator

```bash
forge make:validator CreateUser
```

#### Generate Migration

```bash
forge make:migration create_users_table
```

### Development Commands

#### Start Development Server

```bash
forge serve
forge serve --port 4000
forge serve --host 0.0.0.0
```

#### Build Application

```bash
forge build
```

### Route Commands

#### List Routes

```bash
forge route:list
```

## Usage in Projects

To use forge in your ExpressForge project:

1. Install the CLI package as a dependency
2. Add to your package.json:

```json
{
  "scripts": {
    "forge": "forge"
  }
}
```

3. Use it:

```bash
pnpm forge make:controller UserController
```

## Examples

```bash
# Create a resource controller
forge make:controller PostController --resource

# Create a model with migration
forge make:model Post --migration

# Create authentication middleware
forge make:middleware Authenticate

# Start dev server on custom port
forge serve --port 4000
```

