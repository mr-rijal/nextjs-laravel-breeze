# ExpressForge Quick Start Guide

This guide will help you get started with ExpressForge framework, including the CLI tool, documentation site, and test application.

## Prerequisites

- Node.js 20+ (LTS recommended)
- PNPM 8+

## Initial Setup

### 1. Install Dependencies

```bash
# From project root
pnpm install
```

### 2. Build All Packages

```bash
pnpm build
```

## Using the Forge CLI

### Build CLI Package

```bash
cd packages/cli
pnpm build
```

### Using Forge Commands

After building, you can use forge commands in any ExpressForge project:

```bash
# Generate a controller
forge make:controller UserController

# Generate a model
forge make:model User

# Generate a service
forge make:service UserService

# Start development server
forge serve

# Build application
forge build
```

See [CLI_USAGE.md](./CLI_USAGE.md) for complete CLI documentation.

## Documentation Site

### Start Documentation Site

```bash
# From root
pnpm docs:dev

# Or manually
cd docs-site
pnpm install
pnpm dev
```

The documentation site will open at http://localhost:5173

### Build Documentation Site

```bash
pnpm docs:build
```

The documentation site renders markdown files from the `docs/` directory with:
- Syntax highlighting
- Dark mode support
- Responsive design
- Navigation sidebar

## Test Application

### Start Test Application

```bash
# From root
pnpm test-app:dev

# Or manually
cd test-app
pnpm install
pnpm dev
```

The test app will run at http://localhost:3000

### Using Forge in Test App

```bash
cd test-app

# Generate controller
forge make:controller PostController

# Generate model
forge make:model Post

# Start server
forge serve
```

## Project Structure

```
ExpressForge/
├── packages/
│   ├── core/           # Core framework
│   ├── database/       # Database package
│   ├── validation/     # Validation package
│   ├── auth/           # Authentication package
│   ├── support/        # Support utilities
│   └── cli/            # CLI tool (forge)
├── docs/                # Documentation markdown files
├── docs-site/           # Documentation site (renders docs/)
├── test-app/            # Test application
└── examples/            # Example applications
```

## Next Steps

1. **Explore Documentation**: Start the docs site with `pnpm docs:dev`
2. **Try Test App**: Run `pnpm test-app:dev` and test the framework
3. **Use Forge CLI**: Generate controllers, models, and more
4. **Read Guides**: Check out the documentation in `docs/` folder

## Common Workflows

### Creating a New Feature

```bash
cd test-app

# 1. Generate model
forge make:model Product

# 2. Generate controller
forge make:controller ProductController --resource

# 3. Generate validator
forge make:validator CreateProduct

# 4. Start server
forge serve
```

### Viewing Documentation

```bash
# Start docs site
pnpm docs:dev

# Open http://localhost:5173
```

### Testing Framework

```bash
# Start test app
pnpm test-app:dev

# Test endpoints
curl http://localhost:3000
curl http://localhost:3000/api/health
```

## Troubleshooting

### CLI Not Found

If `forge` command is not found:
1. Build the CLI package: `cd packages/cli && pnpm build`
2. Link it globally or use via pnpm: `pnpm --filter @expressforge/cli forge`

### Documentation Site Issues

If docs site doesn't load:
1. Check that `docs/` folder exists with markdown files
2. Ensure Vite is installed: `cd docs-site && pnpm install`
3. Check browser console for errors

### Test App Issues

If test app doesn't start:
1. Install dependencies: `cd test-app && pnpm install`
2. Check TypeScript config
3. Ensure all workspace packages are built: `pnpm build`

## Resources

- [CLI Usage](./CLI_USAGE.md) - Complete CLI documentation
- [Getting Started](./docs/getting-started.md) - Framework getting started
- [Core Documentation](./docs/core.md) - Core module docs
- [Examples](./docs/examples.md) - Code examples

