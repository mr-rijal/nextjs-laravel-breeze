# Database Module

The Database module provides Prisma integration with an Eloquent-like Model base class for working with databases.

## Table of Contents

- [DatabaseManager](#databasemanager)
- [Model](#model)
- [Query Builder](#query-builder)
- [Relationships](#relationships)
- [Lifecycle Hooks](#lifecycle-hooks)
- [Pagination](#pagination)

## DatabaseManager

The DatabaseManager handles Prisma client connections.

### Setup

```typescript
import { db } from '@expressforge/database'

// Connect to database
db.connect(process.env.DATABASE_URL)

// Access Prisma client
const client = db.client

// Health check
const isHealthy = await db.healthCheck()

// Disconnect
await db.disconnect()
```

### Configuration

```typescript
import { DatabaseManager } from '@expressforge/database'

const db = DatabaseManager.getInstance()

// Connect with custom connection string
db.connect('postgresql://user:password@localhost:5432/mydb')
```

### API Reference

#### `db.connect(connectionString?: string): PrismaClient`

Connects to the database and returns Prisma client.

#### `db.client: PrismaClient`

Gets the Prisma client instance.

#### `db.disconnect(): Promise<void>`

Disconnects from the database.

#### `db.healthCheck(): Promise<boolean>`

Checks database connection health.

## Model

The Model class provides an Eloquent-like interface for database operations.

### Creating Models

```typescript
import { Model } from '@expressforge/database'

export class User extends Model {
  protected static tableName = 'users'
  protected static primaryKey = 'id'
  protected static timestamps = true
}
```

### Finding Records

```typescript
// Find by ID
const user = await User.find(1)

// Find or fail (throws error if not found)
const user = await User.findOrFail(1)

// Find many by IDs
const users = await User.findMany([1, 2, 3])

// Get all records
const users = await User.all()

// Get first record
const user = await User.first()

// Get first or fail
const user = await User.firstOrFail()
```

### Creating Records

```typescript
// Create new record
const user = await User.create({
  email: 'user@example.com',
  name: 'John Doe'
})

// Create and save (instance method)
const user = new User({
  email: 'user@example.com',
  name: 'John Doe'
})
await user.save()
```

### Updating Records

```typescript
// Update by ID
const user = await User.update(1, {
  name: 'Jane Doe'
})

// Update instance
const user = await User.find(1)
await user.update({
  name: 'Jane Doe'
})

// Save changes
user.set('name', 'Jane Doe')
await user.save()
```

### Deleting Records

```typescript
// Delete by ID
await User.delete(1)

// Delete instance
const user = await User.find(1)
await user.delete()
```

### Accessing Attributes

```typescript
const user = await User.find(1)

// Get attribute
const name = user.get('name')
const email = user.get('email', 'default@example.com')

// Set attribute
user.set('name', 'New Name')

// Get all attributes as JSON
const json = user.toJSON()
```

### API Reference

#### Static Methods

- `User.find(id: string | number): Promise<Model | null>`
- `User.findOrFail(id: string | number): Promise<Model>`
- `User.findMany(ids: (string | number)[]): Promise<Model[]>`
- `User.all(): Promise<Model[]>`
- `User.first(): Promise<Model | null>`
- `User.firstOrFail(): Promise<Model>`
- `User.create(data: Record<string, any>): Promise<Model>`
- `User.update(id: string | number, data: Record<string, any>): Promise<Model>`
- `User.delete(id: string | number): Promise<boolean>`
- `User.paginate(page: number, perPage: number): Promise<Paginator<Model>>`

#### Instance Methods

- `model.save(): Promise<this>`
- `model.update(data: Record<string, any>): Promise<this>`
- `model.delete(): Promise<boolean>`
- `model.refresh(): Promise<this>`
- `model.get(key: string, defaultValue?: any): any`
- `model.set(key: string, value: any): this`
- `model.toJSON(): Record<string, any>`

## Query Builder

The Query Builder provides a fluent interface for building database queries.

### Where Clauses

```typescript
// Where equals
const users = await User.where('email', 'user@example.com').get()

// Where in
const users = await User.whereIn('id', [1, 2, 3]).get()

// Multiple where
const users = await User
  .where('status', 'active')
  .where('verified', true)
  .get()
```

### Ordering

```typescript
// Order by
const users = await User
  .orderBy('createdAt', 'desc')
  .get()

// Multiple order by
const users = await User
  .orderBy('status', 'asc')
  .orderBy('name', 'asc')
  .get()
```

### Limiting and Skipping

```typescript
// Limit
const users = await User
  .limit(10)
  .get()

// Skip
const users = await User
  .skip(10)
  .limit(10)
  .get()
```

### Getting Results

```typescript
// Get all results
const users = await User.where('active', true).get()

// Get first result
const user = await User.where('email', 'user@example.com').first()
```

### API Reference

#### `Model.where(field: string, value: any): QueryBuilder<Model>`

Adds a where clause.

#### `Model.whereIn(field: string, values: any[]): QueryBuilder<Model>`

Adds a whereIn clause.

#### `Model.orderBy(field: string, direction: 'asc' | 'desc'): QueryBuilder<Model>`

Adds an orderBy clause.

#### `Model.limit(count: number): QueryBuilder<Model>`

Adds a limit clause.

#### `Model.skip(count: number): QueryBuilder<Model>`

Adds a skip clause.

#### `queryBuilder.get(): Promise<Model[]>`

Executes query and returns results.

#### `queryBuilder.first(): Promise<Model | null>`

Executes query and returns first result.

## Relationships

Relationships can be defined in your models (implementation depends on Prisma schema).

### Example

```typescript
export class User extends Model {
  // Define relationships in your Prisma schema
  // Then use Prisma's include feature
}

// Usage with Prisma
const user = await db.client.user.findUnique({
  where: { id: 1 },
  include: {
    posts: true,
    profile: true
  }
})
```

## Lifecycle Hooks

Models support lifecycle hooks that are called at various points in the model's lifecycle.

### Available Hooks

```typescript
export class User extends Model {
  // Called before creating
  protected async beforeCreate() {
    // Hash password, generate UUID, etc.
  }

  // Called after creating
  protected async afterCreate() {
    // Send welcome email, etc.
  }

  // Called before updating
  protected async beforeUpdate() {
    // Update timestamps, etc.
  }

  // Called after updating
  protected async afterUpdate() {
    // Log changes, etc.
  }

  // Called before deleting
  protected async beforeDelete() {
    // Cleanup related records, etc.
  }

  // Called after deleting
  protected async afterDelete() {
    // Log deletion, etc.
  }
}
```

### Example: Password Hashing

```typescript
import { Hash } from '@expressforge/auth'

export class User extends Model {
  protected async beforeCreate() {
    if (this.get('password')) {
      this.set('password', await Hash.make(this.get('password')))
    }
  }

  protected async beforeUpdate() {
    if (this.get('password')) {
      this.set('password', await Hash.make(this.get('password')))
    }
  }
}
```

## Pagination

Pagination is built-in and easy to use.

### Basic Pagination

```typescript
const result = await User.paginate(1, 15)

// Result structure:
// {
//   data: Model[],
//   currentPage: number,
//   perPage: number,
//   total: number,
//   lastPage: number,
//   from: number,
//   to: number
// }
```

### Using in Controllers

```typescript
export class UserController extends Controller {
  async index(req: Request, res: Response) {
    const request = this.request(req)
    const page = parseInt(request.query.page || '1')
    const perPage = parseInt(request.query.perPage || '15')

    const result = await User.paginate(page, perPage)
    return this.success(result)
  }
}
```

### API Reference

#### `User.paginate(page: number, perPage: number): Promise<Paginator<Model>>`

Paginates query results.

## Accessors and Mutators

Accessors and mutators allow you to transform attribute values when getting or setting them.

### Accessors

```typescript
export class User extends Model {
  get fullName() {
    return `${this.get('firstName')} ${this.get('lastName')}`
  }

  get emailDomain() {
    const email = this.get('email')
    return email ? email.split('@')[1] : null
  }
}

// Usage
const user = await User.find(1)
console.log(user.fullName) // "John Doe"
```

### Mutators

```typescript
export class User extends Model {
  protected getAttributesForDatabase(): Record<string, any> {
    const attrs = super.getAttributesForDatabase()
    
    // Transform attributes before saving
    if (attrs.email) {
      attrs.email = attrs.email.toLowerCase()
    }
    
    return attrs
  }
}
```

## Best Practices

1. **Use Models** - Always use Model classes instead of raw Prisma queries
2. **Lifecycle Hooks** - Use hooks for business logic, not controllers
3. **Validation** - Validate data before saving (use validation package)
4. **Type Safety** - Define TypeScript interfaces for your models
5. **Pagination** - Always paginate large result sets
6. **Transactions** - Use Prisma transactions for complex operations
7. **Indexes** - Define proper indexes in your Prisma schema

## Prisma Schema Example

```prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String
  password  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  posts     Post[]
  profile   Profile?

  @@map("users")
}
```

## Error Handling

```typescript
try {
  const user = await User.findOrFail(999)
} catch (error) {
  if (error.message.includes('not found')) {
    // Handle not found
  }
}
```

