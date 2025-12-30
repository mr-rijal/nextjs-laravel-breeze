import { db } from './DatabaseManager'
import { PrismaClient, Prisma } from '@prisma/client'

export interface Paginator<T> {
  data: T[]
  currentPage: number
  perPage: number
  total: number
  lastPage: number
  from: number
  to: number
}

export abstract class Model<T = any> {
  protected static tableName?: string
  protected static primaryKey: string = 'id'
  protected static timestamps: boolean = true
  protected static connection?: PrismaClient

  protected attributes: Record<string, any> = {}
  protected original: Record<string, any> = {}
  protected exists: boolean = false

  constructor(attributes: Record<string, any> = {}, exists: boolean = false) {
    this.attributes = { ...attributes }
    this.original = { ...attributes }
    this.exists = exists
  }

  protected static getClient(): PrismaClient {
    if (this.connection) {
      return this.connection
    }
    return db.client
  }

  protected static getTableName(): string {
    if (this.tableName) {
      return this.tableName
    }
    // Infer table name from class name (e.g., User -> user, UserPost -> userPost)
    const className = this.name
    return className.charAt(0).toLowerCase() + className.slice(1)
  }

  static async find(id: string | number): Promise<Model | null> {
    const client = this.getClient()
    const tableName = this.getTableName()
    const primaryKey = this.primaryKey

    try {
      const data = await (client as any)[tableName].findUnique({
        where: { [primaryKey]: id },
      })

      if (!data) {
        return null
      }

      return this.hydrate(data)
    } catch (error) {
      throw new Error(`Failed to find ${this.name} with id ${id}: ${error}`)
    }
  }

  static async findOrFail(id: string | number): Promise<Model> {
    const model = await this.find(id)
    if (!model) {
      throw new Error(`${this.name} with id ${id} not found`)
    }
    return model
  }

  static async findMany(ids: (string | number)[]): Promise<Model[]> {
    const client = this.getClient()
    const tableName = this.getTableName()
    const primaryKey = this.primaryKey

    try {
      const data = await (client as any)[tableName].findMany({
        where: { [primaryKey]: { in: ids } },
      })

      return data.map((item: any) => this.hydrate(item))
    } catch (error) {
      throw new Error(`Failed to find many ${this.name}: ${error}`)
    }
  }

  static async all(): Promise<Model[]> {
    const client = this.getClient()
    const tableName = this.getTableName()

    try {
      const data = await (client as any)[tableName].findMany()
      return data.map((item: any) => this.hydrate(item))
    } catch (error) {
      throw new Error(`Failed to get all ${this.name}: ${error}`)
    }
  }

  static async first(): Promise<Model | null> {
    const client = this.getClient()
    const tableName = this.getTableName()

    try {
      const data = await (client as any)[tableName].findFirst()
      if (!data) {
        return null
      }
      return this.hydrate(data)
    } catch (error) {
      throw new Error(`Failed to get first ${this.name}: ${error}`)
    }
  }

  static async firstOrFail(): Promise<Model> {
    const model = await this.first()
    if (!model) {
      throw new Error(`${this.name} not found`)
    }
    return model
  }

  static async create(data: Record<string, any>): Promise<Model> {
    const client = this.getClient()
    const tableName = this.getTableName()
    const instance = new this(data, false)

    // Fire creating event
    await instance.beforeCreate()

    try {
      const created = await (client as any)[tableName].create({
        data: instance.getAttributesForDatabase(),
      })

      instance.hydrate(created)
      instance.exists = true

      // Fire created event
      await instance.afterCreate()

      return instance
    } catch (error) {
      throw new Error(`Failed to create ${this.name}: ${error}`)
    }
  }

  static async update(id: string | number, data: Record<string, any>): Promise<Model> {
    const model = await this.findOrFail(id)
    return model.update(data)
  }

  static async delete(id: string | number): Promise<boolean> {
    const model = await this.findOrFail(id)
    return model.delete()
  }

  static async paginate(page: number = 1, perPage: number = 15): Promise<Paginator<Model>> {
    const client = this.getClient()
    const tableName = this.getTableName()
    const skip = (page - 1) * perPage

    try {
      const [data, total] = await Promise.all([
        (client as any)[tableName].findMany({
          skip,
          take: perPage,
        }),
        (client as any)[tableName].count(),
      ])

      const models = data.map((item: any) => this.hydrate(item))
      const lastPage = Math.ceil(total / perPage)

      return {
        data: models,
        currentPage: page,
        perPage,
        total,
        lastPage,
        from: skip + 1,
        to: Math.min(skip + perPage, total),
      }
    } catch (error) {
      throw new Error(`Failed to paginate ${this.name}: ${error}`)
    }
  }

  static hydrate(data: Record<string, any>): Model {
    const instance = new this(data, true)
    return instance
  }

  protected hydrate(data: Record<string, any>): this {
    this.attributes = { ...data }
    this.original = { ...data }
    this.exists = true
    return this
  }

  protected getAttributesForDatabase(): Record<string, any> {
    const data: Record<string, any> = {}

    for (const key in this.attributes) {
      if (this.attributes.hasOwnProperty(key)) {
        // Apply mutators if needed
        data[key] = this.getAttribute(key)
      }
    }

    return data
  }

  protected getAttribute(key: string): any {
    // Apply accessors if needed
    return this.attributes[key]
  }

  get(key: string, defaultValue?: any): any {
    return this.attributes[key] ?? defaultValue
  }

  set(key: string, value: any): this {
    this.attributes[key] = value
    return this
  }

  getAttributeValue(key: string): any {
    return this.getAttribute(key)
  }

  async save(): Promise<this> {
    const client = (this.constructor as typeof Model).getClient()
    const tableName = (this.constructor as typeof Model).getTableName()
    const primaryKey = (this.constructor as typeof Model).primaryKey

    if (this.exists) {
      await this.beforeUpdate()
      const id = this.attributes[primaryKey]

      const updated = await (client as any)[tableName].update({
        where: { [primaryKey]: id },
        data: this.getAttributesForDatabase(),
      })

      this.hydrate(updated)
      await this.afterUpdate()
    } else {
      await this.beforeCreate()
      const created = await (client as any)[tableName].create({
        data: this.getAttributesForDatabase(),
      })

      this.hydrate(created)
      this.exists = true
      await this.afterCreate()
    }

    return this
  }

  async update(data: Record<string, any>): Promise<this> {
    Object.assign(this.attributes, data)
    return this.save()
  }

  async delete(): Promise<boolean> {
    if (!this.exists) {
      return false
    }

    const client = (this.constructor as typeof Model).getClient()
    const tableName = (this.constructor as typeof Model).getTableName()
    const primaryKey = (this.constructor as typeof Model).primaryKey
    const id = this.attributes[primaryKey]

    await this.beforeDelete()

    try {
      await (client as any)[tableName].delete({
        where: { [primaryKey]: id },
      })

      this.exists = false
      await this.afterDelete()
      return true
    } catch (error) {
      throw new Error(`Failed to delete ${(this.constructor as typeof Model).name}: ${error}`)
    }
  }

  async refresh(): Promise<this> {
    if (!this.exists) {
      throw new Error('Cannot refresh a model that does not exist')
    }

    const primaryKey = (this.constructor as typeof Model).primaryKey
    const id = this.attributes[primaryKey]
    const model = await (this.constructor as typeof Model).find(id)

    if (!model) {
      throw new Error('Model no longer exists in database')
    }

    this.hydrate(model.toJSON())
    return this
  }

  toJSON(): Record<string, any> {
    const json: Record<string, any> = {}

    for (const key in this.attributes) {
      if (this.attributes.hasOwnProperty(key)) {
        json[key] = this.getAttribute(key)
      }
    }

    return json
  }

  // Lifecycle hooks
  protected async beforeCreate(): Promise<void> {}
  protected async afterCreate(): Promise<void> {}
  protected async beforeUpdate(): Promise<void> {}
  protected async afterUpdate(): Promise<void> {}
  protected async beforeDelete(): Promise<void> {}
  protected async afterDelete(): Promise<void> {}

  // Query builder methods (simplified - full implementation would include where, orderBy, etc.)
  static where(field: string, value: any): QueryBuilder<Model> {
    return new QueryBuilder(this).where(field, value)
  }

  static orderBy(field: string, direction: 'asc' | 'desc' = 'asc'): QueryBuilder<Model> {
    return new QueryBuilder(this).orderBy(field, direction)
  }

  static limit(count: number): QueryBuilder<Model> {
    return new QueryBuilder(this).limit(count)
  }
}

export class QueryBuilder<T extends Model> {
  private model: typeof Model
  private conditions: any[] = []
  private orderByFields: any[] = []
  private limitValue?: number
  private skipValue?: number

  constructor(model: typeof Model) {
    this.model = model
  }

  where(field: string, value: any): this {
    this.conditions.push({ field, value, operator: 'equals' })
    return this
  }

  whereIn(field: string, values: any[]): this {
    this.conditions.push({ field, value: values, operator: 'in' })
    return this
  }

  orderBy(field: string, direction: 'asc' | 'desc' = 'asc'): this {
    this.orderByFields.push({ [field]: direction })
    return this
  }

  limit(count: number): this {
    this.limitValue = count
    return this
  }

  skip(count: number): this {
    this.skipValue = count
    return this
  }

  async get(): Promise<T[]> {
    const client = (this.model as any).getClient()
    const tableName = (this.model as any).getTableName()

    const where: any = {}
    for (const condition of this.conditions) {
      if (condition.operator === 'equals') {
        where[condition.field] = condition.value
      } else if (condition.operator === 'in') {
        where[condition.field] = { in: condition.value }
      }
    }

    const orderBy = this.orderByFields.length > 0 ? this.orderByFields : undefined

    try {
      const data = await (client as any)[tableName].findMany({
        where: Object.keys(where).length > 0 ? where : undefined,
        orderBy,
        take: this.limitValue,
        skip: this.skipValue,
      })

      return data.map((item: any) => this.model.hydrate(item)) as T[]
    } catch (error) {
      throw new Error(`Query failed: ${error}`)
    }
  }

  async first(): Promise<T | null> {
    const results = await this.limit(1).get()
    return results[0] || null
  }
}

