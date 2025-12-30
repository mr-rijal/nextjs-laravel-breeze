# Authentication Module

The Authentication module provides JWT-based authentication, password hashing, and authentication middleware.

## Table of Contents

- [Overview](#overview)
- [Password Hashing](#password-hashing)
- [JWT Tokens](#jwt-tokens)
- [Authentication](#authentication)
- [Middleware](#middleware)
- [Best Practices](#best-practices)

## Overview

The Auth module provides:

- Password hashing with bcrypt
- JWT token generation and verification
- Authentication facade
- Authentication middleware

### Installation

```typescript
import { Auth, Hash, JWT } from '@expressforge/auth'
import { Authenticate } from '@expressforge/auth'
```

## Password Hashing

The `Hash` class provides secure password hashing using bcrypt.

### Hashing Passwords

```typescript
import { Hash } from '@expressforge/auth'

// Hash a password
const hashedPassword = await Hash.make('password123')

// Hash with custom rounds (default is 10)
const hashedPassword = await Hash.make('password123', 12)
```

### Verifying Passwords

```typescript
// Check if password matches hash
const isValid = await Hash.check('password123', hashedPassword)

if (isValid) {
  // Password is correct
}
```

### Checking if Rehash is Needed

```typescript
// Check if hash needs to be regenerated with new rounds
if (Hash.needsRehash(hashedPassword, 12)) {
  const newHash = await Hash.make('password123', 12)
}
```

### Using in Models

```typescript
import { Model } from '@expressforge/database'
import { Hash } from '@expressforge/auth'

export class User extends Model {
  protected async beforeCreate() {
    if (this.get('password')) {
      this.set('password', await Hash.make(this.get('password')))
    }
  }

  protected async beforeUpdate() {
    // Only hash if password is being updated
    if (this.get('password') && !this.get('password').startsWith('$2')) {
      this.set('password', await Hash.make(this.get('password')))
    }
  }
}
```

### API Reference

#### `Hash.make(value: string, rounds?: number): Promise<string>`

Hashes a password with bcrypt.

#### `Hash.check(value: string, hashedValue: string): Promise<boolean>`

Verifies a password against a hash.

#### `Hash.needsRehash(hashedValue: string, rounds?: number): boolean`

Checks if a hash needs to be regenerated.

## JWT Tokens

The `JWT` class handles JSON Web Token generation and verification.

### Configuration

```typescript
import { JWT } from '@expressforge/auth'

// Configure JWT (usually done once at app startup)
JWT.config({
  secret: process.env.JWT_SECRET || 'your-secret-key',
  expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  issuer: 'myapp.com',
  audience: 'myapp.com'
})
```

### Signing Tokens

```typescript
// Sign a token
const token = JWT.sign({
  userId: user.id,
  email: user.email
})

// Sign with custom expiration
const token = JWT.sign(
  { userId: user.id },
  { expiresIn: '1h' }
)

// Sign with custom secret
const token = JWT.sign(
  { userId: user.id },
  { secret: 'custom-secret' }
)
```

### Verifying Tokens

```typescript
try {
  const payload = JWT.verify(token)
  // payload contains the decoded token data
  const userId = payload.userId
} catch (error) {
  // Token is invalid or expired
}
```

### Decoding Tokens (Without Verification)

```typescript
// Decode without verification (use with caution)
const payload = JWT.decode(token)
```

### API Reference

#### `JWT.config(config: Partial<JWTConfig>): void`

Configures default JWT settings.

#### `JWT.sign(payload: object, config?: Partial<JWTConfig>): string`

Signs a JWT token.

#### `JWT.verify(token: string, config?: Partial<JWTConfig>): object | string`

Verifies and decodes a JWT token.

#### `JWT.decode(token: string): object | string | null`

Decodes a JWT token without verification.

## Authentication

The `Auth` class provides a facade for authentication operations.

### Login (Attempt)

```typescript
import { Auth } from '@expressforge/auth'
import { User } from '../Models/User'

// Attempt login with credentials
const token = await Auth.attempt(
  {
    email: 'user@example.com',
    password: 'password123'
  },
  async (email) => {
    // Load user from database
    return await User.where('email', email).first()
  }
)

if (token) {
  // Login successful, return token to client
  return { token, user: Auth.user() }
} else {
  // Invalid credentials
  return { error: 'Invalid credentials' }
}
```

### Manual Login

```typescript
// Login a user manually (after verifying credentials)
const user = await User.find(1)
const token = Auth.login(user)

// Token is returned, user is stored in Auth
```

### Getting Authenticated User

```typescript
// Get current user (synchronous)
const user = Auth.user()

// Get current user (async, loads from token if needed)
const user = await Auth.userAsync()
```

### Checking Authentication

```typescript
// Check if user is authenticated
if (Auth.check()) {
  const user = Auth.user()
  // User is authenticated
}

// Async check
if (await Auth.checkAsync()) {
  // User is authenticated
}

// Check if user is guest
if (Auth.guest()) {
  // User is not authenticated
}
```

### Getting User ID

```typescript
const userId = Auth.id()
```

### Logout

```typescript
Auth.logout()
```

### Setting Request Context

```typescript
import { Request } from '@expressforge/core'
import { Auth } from '@expressforge/auth'

// In middleware or route handler
Auth.setRequest(request)
```

### API Reference

#### `Auth.attempt(credentials: { email: string; password: string }, userProvider?: Function): Promise<string | null>`

Attempts to authenticate a user with credentials.

#### `Auth.login(user: any): string`

Logs in a user and returns a JWT token.

#### `Auth.logout(): void`

Logs out the current user.

#### `Auth.user(): any`

Gets the current authenticated user.

#### `Auth.userAsync(): Promise<any>`

Gets the current authenticated user (async).

#### `Auth.check(): boolean`

Checks if a user is authenticated.

#### `Auth.checkAsync(): Promise<boolean>`

Checks if a user is authenticated (async).

#### `Auth.guest(): boolean`

Checks if user is a guest (not authenticated).

#### `Auth.id(): string | number | undefined`

Gets the authenticated user's ID.

#### `Auth.setRequest(request: Request): void`

Sets the request context for authentication.

## Middleware

The `Authenticate` middleware protects routes by verifying JWT tokens.

### Basic Usage

```typescript
import { Authenticate } from '@expressforge/auth'
import { Router } from '@expressforge/core'

const router = Router.getInstance()

// Register middleware
router.middleware('auth', new Authenticate())

// Use in routes
Route.group({ middleware: ['auth'] }, () => {
  Route.get('/api/profile', ProfileController, 'show')
  Route.get('/api/dashboard', DashboardController, 'index')
})
```

### Custom Middleware

```typescript
import { Middleware } from '@expressforge/core'
import { Auth } from '@expressforge/auth'

export class AuthenticateMiddleware implements Middleware {
  async handle(request: Request, response: Response, next: NextFunction) {
    const token = request.bearerToken()

    if (!token) {
      return response.status(401).json({ message: 'Unauthenticated' })
    }

    try {
      const payload = JWT.verify(token) as any
      const user = await User.find(payload.userId)
      
      if (!user) {
        return response.status(401).json({ message: 'User not found' })
      }

      request.user = user
      Auth.setRequest(request)
      next()
    } catch (error) {
      return response.status(401).json({ message: 'Invalid token' })
    }
  }
}
```

## Complete Authentication Flow

### Registration

```typescript
import { Hash } from '@expressforge/auth'
import { User } from '../Models/User'
import { z } from '@expressforge/validation'

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2)
})

export class AuthController extends Controller {
  async register(req: Request, res: Response) {
    const request = this.request(req)
    
    try {
      const validated = await request.validate(RegisterSchema)
      
      // Check if user exists
      const existing = await User.where('email', validated.email).first()
      if (existing) {
        return this.error('Email already registered', 409)
      }
      
      // Create user (password will be hashed in model hook)
      const user = await User.create(validated)
      
      // Generate token
      const token = Auth.login(user)
      
      return this.created({ user, token }, 'User registered successfully')
    } catch (error) {
      if (error.name === 'ValidationError') {
        return this.validationError(error.errors)
      }
      throw error
    }
  }
}
```

### Login

```typescript
export class AuthController extends Controller {
  async login(req: Request, res: Response) {
    const request = this.request(req)
    
    try {
      const { email, password } = await request.validate(
        z.object({
          email: z.string().email(),
          password: z.string()
        })
      )
      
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
    } catch (error) {
      if (error.name === 'ValidationError') {
        return this.validationError(error.errors)
      }
      throw error
    }
  }
}
```

### Protected Routes

```typescript
// routes/api.ts
Route.post('/api/auth/register', AuthController, 'register')
Route.post('/api/auth/login', AuthController, 'login')

Route.group({ middleware: ['auth'] }, () => {
  Route.get('/api/profile', UserController, 'profile')
  Route.put('/api/profile', UserController, 'updateProfile')
  Route.post('/api/logout', AuthController, 'logout')
})
```

### Getting Current User

```typescript
export class UserController extends Controller {
  async profile(req: Request, res: Response) {
    const user = Auth.user()
    return this.success({ user })
  }
}
```

## Best Practices

1. **Always Hash Passwords** - Never store plain text passwords
2. **Use Strong Secrets** - Use strong, random JWT secrets
3. **Set Expiration** - Always set token expiration
4. **Verify Tokens** - Always verify tokens in middleware
5. **Handle Errors** - Properly handle authentication errors
6. **Refresh Tokens** - Consider implementing refresh tokens for long-lived sessions
7. **Rate Limiting** - Implement rate limiting on login endpoints
8. **HTTPS Only** - Always use HTTPS in production

## Security Considerations

- Use environment variables for JWT secrets
- Set appropriate token expiration times
- Implement refresh token mechanism for better security
- Use secure password hashing (bcrypt with sufficient rounds)
- Implement rate limiting on authentication endpoints
- Validate and sanitize all user input
- Use HTTPS in production
- Consider implementing 2FA for sensitive applications

