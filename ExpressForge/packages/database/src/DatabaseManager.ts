import { PrismaClient } from '@prisma/client'

export class DatabaseManager {
  private static instance: DatabaseManager
  private _client?: PrismaClient

  private constructor() {}

  static getInstance(): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager()
    }
    return DatabaseManager.instance
  }

  connect(connectionString?: string): PrismaClient {
    if (!this._client) {
      this._client = new PrismaClient({
        datasources: connectionString
          ? {
              db: {
                url: connectionString,
              },
            }
          : undefined,
      })
    }
    return this._client
  }

  get client(): PrismaClient {
    if (!this._client) {
      throw new Error('Database not connected. Call connect() first.')
    }
    return this._client
  }

  async disconnect(): Promise<void> {
    if (this._client) {
      await this._client.$disconnect()
      this._client = undefined
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      if (!this._client) {
        return false
      }
      await this._client.$queryRaw`SELECT 1`
      return true
    } catch {
      return false
    }
  }
}

export const db = DatabaseManager.getInstance()

