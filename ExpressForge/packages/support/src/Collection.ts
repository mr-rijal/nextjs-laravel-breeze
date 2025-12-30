export class Collection<T = any> {
  private items: T[] = []

  constructor(items: T[] | Collection<T> = []) {
    if (items instanceof Collection) {
      this.items = [...items.all()]
    } else {
      this.items = [...items]
    }
  }

  all(): T[] {
    return [...this.items]
  }

  push(...items: T[]): this {
    this.items.push(...items)
    return this
  }

  first(): T | undefined {
    return this.items[0]
  }

  last(): T | undefined {
    return this.items[this.items.length - 1]
  }

  get(index: number): T | undefined {
    return this.items[index]
  }

  count(): number {
    return this.items.length
  }

  isEmpty(): boolean {
    return this.items.length === 0
  }

  isNotEmpty(): boolean {
    return this.items.length > 0
  }

  filter(callback: (item: T, index: number) => boolean): Collection<T> {
    return new Collection(this.items.filter(callback))
  }

  map<U>(callback: (item: T, index: number) => U): Collection<U> {
    return new Collection(this.items.map(callback))
  }

  forEach(callback: (item: T, index: number) => void): this {
    this.items.forEach(callback)
    return this
  }

  reduce<U>(callback: (accumulator: U, item: T, index: number) => U, initialValue: U): U {
    return this.items.reduce(callback, initialValue)
  }

  find(callback: (item: T, index: number) => boolean): T | undefined {
    return this.items.find(callback)
  }

  findIndex(callback: (item: T, index: number) => boolean): number {
    return this.items.findIndex(callback)
  }

  includes(item: T): boolean {
    return this.items.includes(item)
  }

  indexOf(item: T): number {
    return this.items.indexOf(item)
  }

  slice(start?: number, end?: number): Collection<T> {
    return new Collection(this.items.slice(start, end))
  }

  sort(compareFn?: (a: T, b: T) => number): this {
    this.items.sort(compareFn)
    return this
  }

  reverse(): this {
    this.items.reverse()
    return this
  }

  shuffle(): this {
    for (let i = this.items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[this.items[i], this.items[j]] = [this.items[j], this.items[i]]
    }
    return this
  }

  take(count: number): Collection<T> {
    return new Collection(this.items.slice(0, count))
  }

  skip(count: number): Collection<T> {
    return new Collection(this.items.slice(count))
  }

  chunk(size: number): Collection<Collection<T>> {
    const chunks: Collection<T>[] = []
    for (let i = 0; i < this.items.length; i += size) {
      chunks.push(new Collection(this.items.slice(i, i + size)))
    }
    return new Collection(chunks)
  }

  pluck(key: string): Collection<any> {
    return new Collection(this.items.map((item: any) => item?.[key]))
  }

  unique(key?: string): Collection<T> {
    if (key) {
      const seen = new Set()
      return new Collection(
        this.items.filter((item: any) => {
          const value = item?.[key]
          if (seen.has(value)) {
            return false
          }
          seen.add(value)
          return true
        })
      )
    }
    return new Collection([...new Set(this.items)])
  }

  groupBy(key: string | ((item: T) => string)): Record<string, Collection<T>> {
    const groups: Record<string, T[]> = {}
    const getKey = typeof key === 'function' ? key : (item: any) => item?.[key]

    this.items.forEach((item) => {
      const groupKey = String(getKey(item))
      if (!groups[groupKey]) {
        groups[groupKey] = []
      }
      groups[groupKey].push(item)
    })

    const result: Record<string, Collection<T>> = {}
    for (const [groupKey, items] of Object.entries(groups)) {
      result[groupKey] = new Collection(items)
    }
    return result
  }

  keyBy(key: string | ((item: T) => string)): Record<string, T> {
    const result: Record<string, T> = {}
    const getKey = typeof key === 'function' ? key : (item: any) => item?.[key]

    this.items.forEach((item) => {
      const groupKey = String(getKey(item))
      result[groupKey] = item
    })

    return result
  }

  toArray(): T[] {
    return this.all()
  }

  toJSON(): T[] {
    return this.all()
  }

  [Symbol.iterator](): Iterator<T> {
    return this.items[Symbol.iterator]()
  }
}

