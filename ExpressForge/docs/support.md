# Support Module

The Support module provides utility classes and helper functions for common operations.

## Table of Contents

- [Collection](#collection)
- [Helpers](#helpers)
- [Logger](#logger)
- [Env](#env)

## Collection

The `Collection` class provides a fluent, convenient wrapper for working with arrays of data.

### Creating Collections

```typescript
import { Collection } from '@expressforge/support'

// From array
const collection = new Collection([1, 2, 3, 4, 5])

// From another collection
const collection2 = new Collection(collection)

// Empty collection
const empty = new Collection()
```

### Basic Operations

```typescript
const users = new Collection([
  { id: 1, name: 'John', age: 25 },
  { id: 2, name: 'Jane', age: 30 },
  { id: 3, name: 'Bob', age: 25 }
])

// Get all items
const all = users.all()

// Get first item
const first = users.first()

// Get last item
const last = users.last()

// Get item by index
const user = users.get(0)

// Count items
const count = users.count()

// Check if empty
if (users.isEmpty()) {
  // Collection is empty
}

// Check if not empty
if (users.isNotEmpty()) {
  // Collection has items
}
```

### Filtering

```typescript
// Filter items
const adults = users.filter(user => user.age >= 18)

// Find single item
const user = users.find(user => user.id === 1)

// Find index
const index = users.findIndex(user => user.id === 1)

// Check if includes
if (users.includes(user)) {
  // User is in collection
}
```

### Mapping and Transformation

```typescript
// Map to new collection
const names = users.map(user => user.name)

// Pluck specific field
const names = users.pluck('name')

// Reduce
const totalAge = users.reduce((sum, user) => sum + user.age, 0)
```

### Sorting and Ordering

```typescript
// Sort
users.sort((a, b) => a.age - b.age)

// Reverse
users.reverse()

// Shuffle
users.shuffle()
```

### Slicing and Pagination

```typescript
// Take first N items
const firstThree = users.take(3)

// Skip first N items
const rest = users.skip(2)

// Slice
const middle = users.slice(1, 3)

// Chunk into smaller collections
const chunks = users.chunk(2)
// Returns Collection of Collections
```

### Grouping

```typescript
// Group by field
const grouped = users.groupBy('age')
// Returns: { "25": Collection, "30": Collection }

// Group by callback
const grouped = users.groupBy(user => user.age >= 18 ? 'adult' : 'minor')

// Key by field
const keyed = users.keyBy('id')
// Returns: { "1": user1, "2": user2, "3": user3 }
```

### Unique Values

```typescript
// Get unique items
const unique = users.unique()

// Get unique by field
const uniqueAges = users.unique('age')
```

### Iteration

```typescript
// For each
users.forEach((user, index) => {
  console.log(user.name)
})

// Iterate with for...of
for (const user of users) {
  console.log(user.name)
}
```

### Conversion

```typescript
// To array
const array = users.toArray()

// To JSON
const json = users.toJSON()
```

### API Reference

#### `new Collection<T>(items?: T[] | Collection<T>)`

Creates a new collection.

#### `collection.all(): T[]`

Gets all items as array.

#### `collection.first(): T | undefined`

Gets first item.

#### `collection.last(): T | undefined`

Gets last item.

#### `collection.get(index: number): T | undefined`

Gets item by index.

#### `collection.count(): number`

Gets item count.

#### `collection.isEmpty(): boolean`

Checks if collection is empty.

#### `collection.isNotEmpty(): boolean`

Checks if collection is not empty.

#### `collection.filter(callback: (item: T, index: number) => boolean): Collection<T>`

Filters items.

#### `collection.map<U>(callback: (item: T, index: number) => U): Collection<U>`

Maps items to new collection.

#### `collection.find(callback: (item: T, index: number) => boolean): T | undefined`

Finds first matching item.

#### `collection.pluck(key: string): Collection<any>`

Extracts field values.

#### `collection.groupBy(key: string | Function): Record<string, Collection<T>>`

Groups items by key.

#### `collection.unique(key?: string): Collection<T>`

Gets unique items.

## Helpers

Helper functions provide common utility operations.

### Type Conversion

```typescript
import { str, int, float, bool, array, object } from '@expressforge/support'

// Convert to string
const strValue = str(123) // "123"

// Convert to integer
const intValue = int("42") // 42
const intValue = int("abc", 0) // 0 (default)

// Convert to float
const floatValue = float("3.14") // 3.14

// Convert to boolean
const boolValue = bool("true") // true
const boolValue = bool("1") // true
const boolValue = bool("yes") // true

// Convert to array
const arr = array("single") // ["single"]
const arr = array(["multiple"]) // ["multiple"]

// Convert to object
const obj = object({ key: "value" }) // { key: "value" }
```

### String Manipulation

```typescript
import { slug, camelCase, kebabCase, snakeCase, pascalCase, truncate } from '@expressforge/support'

// Generate slug
const slugged = slug("Hello World!") // "hello-world"

// Case conversion
camelCase("hello-world") // "helloWorld"
kebabCase("helloWorld") // "hello-world"
snakeCase("helloWorld") // "hello_world"
pascalCase("helloWorld") // "HelloWorld"

// Truncate
truncate("Long text here", 10) // "Long text..."
truncate("Long text here", 10, "...") // "Long text..."
```

### UUID and Random

```typescript
import { uuid, randomString } from '@expressforge/support'

// Generate UUID
const id = uuid() // "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx"

// Generate random string
const random = randomString(32) // Random 32 character string
```

### Utility Functions

```typescript
import { isEmpty, isNotEmpty, plural, tap, optional } from '@expressforge/support'

// Check if empty
isEmpty(null) // true
isEmpty("") // true
isEmpty([]) // true
isEmpty({}) // true

// Check if not empty
isNotEmpty("text") // true

// Pluralize
plural(1, "user") // "user"
plural(2, "user") // "users"
plural(2, "user", "people") // "people"

// Tap (execute callback and return value)
const result = tap([1, 2, 3], arr => arr.push(4)) // [1, 2, 3, 4]

// Optional (return value or default)
optional(null, "default") // "default"
optional("value", "default") // "value"
```

## Logger

The `Logger` class provides structured logging with different log levels.

### Basic Usage

```typescript
import { Logger, LogLevel } from '@expressforge/support'

const logger = new Logger({
  level: LogLevel.INFO,
  prefix: 'MyApp',
  timestamp: true
})

logger.info('Application started')
logger.warn('This is a warning')
logger.error('An error occurred', error)
logger.debug('Debug information')
```

### Log Levels

```typescript
enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3
}
```

### Configuration

```typescript
const logger = new Logger({
  level: LogLevel.WARN, // Only log warnings and errors
  prefix: 'API',
  timestamp: true
})

// Change level at runtime
logger.setLevel(LogLevel.DEBUG)

// Change prefix
logger.setPrefix('Database')
```

### Default Logger

```typescript
import { logger } from '@expressforge/support'

// Use default logger instance
logger.info('Using default logger')
```

### API Reference

#### `new Logger(options?: LoggerOptions)`

Creates a new logger instance.

#### `logger.debug(message: string, ...args: any[]): void`

Logs debug message.

#### `logger.info(message: string, ...args: any[]): void`

Logs info message.

#### `logger.warn(message: string, ...args: any[]): void`

Logs warning message.

#### `logger.error(message: string, error?: Error, ...args: any[]): void`

Logs error message.

#### `logger.setLevel(level: LogLevel): void`

Sets log level.

#### `logger.setPrefix(prefix: string): void`

Sets log prefix.

## Env

The `Env` class provides a convenient way to access environment variables with type conversion.

### Basic Usage

```typescript
import { Env } from '@expressforge/support'

// Get environment variable
const port = Env.get('PORT', 3000)

// Type-specific getters
const port = Env.number('PORT', 3000)
const debug = Env.boolean('DEBUG', false)
const name = Env.string('APP_NAME', 'MyApp')
const hosts = Env.array('ALLOWED_HOSTS', ['localhost'])
```

### Type Conversion

```typescript
// String
const value = Env.string('KEY', 'default')

// Number
const value = Env.number('PORT', 3000)

// Boolean
const value = Env.boolean('DEBUG', false)
// Accepts: "true", "1", "yes", "on" (case insensitive)

// Array (comma-separated)
const value = Env.array('HOSTS', ['localhost'])
// "host1,host2,host3" => ["host1", "host2", "host3"]
```

### Checking Existence

```typescript
if (Env.has('DATABASE_URL')) {
  // Environment variable exists
}
```

### Caching

Environment variables are cached after first access for performance.

```typescript
// Clear cache (useful in tests)
Env.clearCache()
```

### API Reference

#### `Env.get(key: string, defaultValue?: any): any`

Gets environment variable with auto type conversion.

#### `Env.string(key: string, defaultValue?: string): string`

Gets environment variable as string.

#### `Env.number(key: string, defaultValue?: number): number`

Gets environment variable as number.

#### `Env.boolean(key: string, defaultValue?: boolean): boolean`

Gets environment variable as boolean.

#### `Env.array(key: string, defaultValue?: string[]): string[]`

Gets environment variable as array (comma-separated).

#### `Env.has(key: string): boolean`

Checks if environment variable exists.

#### `Env.clearCache(): void`

Clears the environment variable cache.

## Best Practices

1. **Use Collections** - Use Collection class for array operations
2. **Type Safety** - Use type-specific Env getters
3. **Logging** - Use appropriate log levels
4. **Helpers** - Use helper functions for common operations
5. **Performance** - Env values are cached automatically

