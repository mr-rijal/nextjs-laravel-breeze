# ExpressForge Hello World Example

A simple example application demonstrating ExpressForge framework usage.

## Running

```bash
# Install dependencies (from root)
pnpm install

# Run in development mode
pnpm --filter expressforge-hello-world dev

# Build
pnpm --filter expressforge-hello-world build

# Start production
pnpm --filter expressforge-hello-world start
```

## Endpoints

- `GET /` - Hello message
- `GET /api/hello` - API hello message

