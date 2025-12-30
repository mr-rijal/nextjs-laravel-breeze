# Validation Module

The Validation module provides Zod-based validation for request data.

## Table of Contents

- [Overview](#overview)
- [Basic Validation](#basic-validation)
- [Schema Definition](#schema-definition)
- [Custom Validation](#custom-validation)
- [Error Handling](#error-handling)
- [Integration with Request](#integration-with-request)

## Overview

ExpressForge uses Zod for schema validation. Zod provides a powerful, type-safe way to validate data.

### Installation

The validation module is included in `@expressforge/validation`:

```typescript
import { z } from '@expressforge/validation'
import { Validator } from '@expressforge/validation'
```

## Basic Validation

### Creating Schemas

```typescript
import { z } from '@expressforge/validation'

// Simple schema
const UserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  age: z.number().min(18).max(100)
})

// Validate data
const result = await Validator.validate(UserSchema, {
  email: 'user@example.com',
  password: 'password123',
  age: 25
})
```

### Using in Controllers

```typescript
import { Controller } from '@expressforge/core'
import { z } from '@expressforge/validation'

const CreateUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required')
})

export class UserController extends Controller {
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
}
```

## Schema Definition

### String Validation

```typescript
z.string()
  .min(3, 'Must be at least 3 characters')
  .max(50, 'Must not exceed 50 characters')
  .email('Invalid email format')
  .url('Invalid URL format')
  .uuid('Invalid UUID format')
  .regex(/^[A-Z]/, 'Must start with uppercase letter')
```

### Number Validation

```typescript
z.number()
  .min(0, 'Must be positive')
  .max(100, 'Must not exceed 100')
  .int('Must be an integer')
  .positive('Must be positive')
  .negative('Must be negative')
```

### Boolean Validation

```typescript
z.boolean()
```

### Date Validation

```typescript
z.date()
  .min(new Date('2020-01-01'), 'Date must be after 2020')
  .max(new Date(), 'Date cannot be in the future')
```

### Array Validation

```typescript
z.array(z.string())
  .min(1, 'At least one item required')
  .max(10, 'Maximum 10 items allowed')

// Array of objects
z.array(z.object({
  name: z.string(),
  value: z.number()
}))
```

### Object Validation

```typescript
z.object({
  name: z.string(),
  email: z.string().email(),
  age: z.number().optional(),
  tags: z.array(z.string()).default([])
})
```

### Enum Validation

```typescript
z.enum(['admin', 'user', 'guest'])

// Or use native enum
enum Role {
  Admin = 'admin',
  User = 'user',
  Guest = 'guest'
}
z.nativeEnum(Role)
```

### Optional and Nullable

```typescript
z.string().optional()        // Field may be undefined
z.string().nullable()        // Field may be null
z.string().nullish()         // Field may be null or undefined
z.string().default('value')  // Default value if missing
```

### Union Types

```typescript
z.union([z.string(), z.number()])
z.string().or(z.number())
```

## Custom Validation

### Refinement

```typescript
z.string().refine(
  (val) => val.length >= 8,
  { message: 'Password must be at least 8 characters' }
)

z.string().refine(
  (val) => /[A-Z]/.test(val),
  { message: 'Password must contain uppercase letter' }
)
```

### Custom Error Messages

```typescript
z.string({
  required_error: 'Email is required',
  invalid_type_error: 'Email must be a string'
})
  .email('Invalid email format')
```

### Conditional Validation

```typescript
z.object({
  type: z.enum(['individual', 'company']),
  name: z.string(),
  companyName: z.string().optional()
}).refine(
  (data) => {
    if (data.type === 'company') {
      return !!data.companyName
    }
    return true
  },
  {
    message: 'Company name is required for company type',
    path: ['companyName']
  }
)
```

### Async Validation

```typescript
z.string().refine(
  async (email) => {
    const exists = await checkEmailExists(email)
    return !exists
  },
  { message: 'Email already taken' }
)
```

## Error Handling

### ValidationException

When validation fails, a `ValidationException` is thrown with formatted errors.

```typescript
import { Validator, ValidationException } from '@expressforge/validation'

try {
  const result = await Validator.validate(schema, data)
} catch (error) {
  if (error instanceof ValidationException) {
    // error.errors is a Record<string, string[]>
    // {
    //   "email": ["Invalid email format"],
    //   "password": ["Password must be at least 8 characters"]
    // }
    console.log(error.errors)
  }
}
```

### Error Format

```typescript
{
  "field": ["error message 1", "error message 2"],
  "nested.field": ["error message"]
}
```

### Using in Controllers

```typescript
export class UserController extends Controller {
  async store(req: Request, res: Response) {
    const request = this.request(req)
    
    try {
      const validated = await request.validate(CreateUserSchema)
      // Use validated data
    } catch (error) {
      if (error.name === 'ValidationError') {
        return this.validationError(error.errors, 'Validation failed')
      }
      return this.error('An error occurred', 500)
    }
  }
}
```

## Integration with Request

The Request class has built-in validation support.

### Basic Usage

```typescript
import { Request } from '@expressforge/core'
import { z } from '@expressforge/validation'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
})

// In controller or route handler
const request = new Request(req)
const validated = await request.validate(schema)
```

### ValidationError

The Request class throws `ValidationError` which has the same structure as `ValidationException`.

```typescript
try {
  const validated = await request.validate(schema)
} catch (error) {
  if (error.name === 'ValidationError') {
    // error.errors contains the validation errors
    return response.validationError(error.errors)
  }
}
```

## Common Patterns

### Reusable Schemas

```typescript
// app/Validators/Schemas.ts
import { z } from '@expressforge/validation'

export const EmailSchema = z.string().email('Invalid email format')

export const PasswordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain uppercase letter')
  .regex(/[0-9]/, 'Password must contain number')

export const CreateUserSchema = z.object({
  email: EmailSchema,
  password: PasswordSchema,
  firstName: z.string().min(2),
  lastName: z.string().min(2)
})
```

### Partial Validation

```typescript
// For update operations
const UpdateUserSchema = CreateUserSchema.partial()
```

### Nested Objects

```typescript
const AddressSchema = z.object({
  street: z.string(),
  city: z.string(),
  zipCode: z.string()
})

const UserSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  address: AddressSchema
})
```

### Array of Objects

```typescript
const ItemSchema = z.object({
  name: z.string(),
  quantity: z.number().min(1),
  price: z.number().positive()
})

const OrderSchema = z.object({
  items: z.array(ItemSchema).min(1, 'At least one item required')
})
```

## Best Practices

1. **Define Schemas Separately** - Keep validation schemas in dedicated files
2. **Reuse Schemas** - Create base schemas and extend them
3. **Clear Error Messages** - Provide helpful error messages
4. **Validate Early** - Validate in controllers, not in services
5. **Type Safety** - Use TypeScript with Zod for type inference
6. **Async Validation** - Use async validation for database checks
7. **Consistent Format** - Use consistent error message format

## Type Inference

Zod provides excellent TypeScript type inference:

```typescript
const UserSchema = z.object({
  email: z.string().email(),
  name: z.string()
})

// Type is inferred as { email: string; name: string }
type User = z.infer<typeof UserSchema>

// Use in functions
function createUser(data: z.infer<typeof UserSchema>) {
  // TypeScript knows the structure
}
```

## API Reference

### Validator Class

#### `Validator.validate<T>(schema: ZodType, data: any): Promise<T>`

Validates data asynchronously against a schema.

#### `Validator.validateSync<T>(schema: ZodType, data: any): T`

Validates data synchronously against a schema.

### ValidationException

#### `error.errors: Record<string, string[]>`

Object containing validation errors keyed by field path.

