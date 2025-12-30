# ExpressForge Setup Instructions

## Prerequisites

- Node.js 20+ (LTS recommended)
- PNPM 8+
- TypeScript 5.3+

## Initial Setup

1. **Install PNPM** (if not already installed):
   ```bash
   npm install -g pnpm
   ```

2. **Install Dependencies**:
   ```bash
   pnpm install
   ```

3. **Build All Packages**:
   ```bash
   pnpm build
   ```

## Development

### Running Example Applications

```bash
# Run hello-world example
pnpm --filter expressforge-hello-world dev
```

### Building Packages Individually

```bash
# Build core package
pnpm --filter @expressforge/core build

# Build all packages in watch mode
pnpm --filter "@expressforge/*" dev
```

### Running Tests

```bash
# Run all tests
pnpm test

# Run tests for specific package
pnpm --filter @expressforge/core test
```

## Creating a New Application

1. **Create your project directory**:
   ```bash
   mkdir my-app
   cd my-app
   ```

2. **Initialize package.json**:
   ```bash
   pnpm init
   ```

3. **Install ExpressForge packages**:
   ```bash
   pnpm add @expressforge/core @expressforge/database @expressforge/auth @expressforge/validation
   pnpm add -D typescript @types/node @types/express tsx
   ```

4. **Create TypeScript configuration**:
   ```json
   {
     "extends": "@expressforge/core/tsconfig.json",
     "compilerOptions": {
       "outDir": "./dist",
       "rootDir": "./src"
     }
   }
   ```

5. **Create your server file** (see QUICKSTART.md for examples)

## Database Setup (Prisma)

1. **Install Prisma CLI**:
   ```bash
   pnpm add -D prisma
   ```

2. **Initialize Prisma**:
   ```bash
   pnpm prisma init
   ```

3. **Configure your database** in `prisma/schema.prisma`

4. **Generate Prisma Client**:
   ```bash
   pnpm prisma generate
   ```

5. **Run migrations**:
   ```bash
   pnpm prisma migrate dev
   ```

## Environment Variables

Create a `.env` file in your project root:

```env
NODE_ENV=development
PORT=3000
APP_URL=http://localhost:3000

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/mydb"

# JWT
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=7d
```

## Troubleshooting

### TypeScript Errors

If you encounter TypeScript errors:
1. Ensure all packages are built: `pnpm build`
2. Check that TypeScript version matches (5.3+)
3. Clear node_modules and reinstall: `rm -rf node_modules pnpm-lock.yaml && pnpm install`

### Module Resolution Issues

If you see module resolution errors:
1. Ensure workspace is configured correctly in `pnpm-workspace.yaml`
2. Check `tsconfig.json` paths configuration
3. Verify package.json exports in each package

### Build Errors

If builds fail:
1. Check Node.js version: `node --version` (should be 20+)
2. Clear Turbo cache: `pnpm turbo clean`
3. Rebuild from scratch: `pnpm clean && pnpm install && pnpm build`

