import type { RequestType as Request } from '@expressforge/core'
import { JWT } from './JWT'
import { Hash } from './Hash'

export interface AuthConfig {
  guard?: string
  userProvider?: () => Promise<any>
  jwtSecret?: string
  jwtExpiresIn?: string | number
}

export class Auth {
  private static user?: any
  private static request?: any

  static setRequest(request: any): void {
    this.request = request
    this.user = request.user
  }

  static user(): any {
    return this.user
  }

  static async userAsync(): Promise<any> {
    if (this.user) {
      return this.user
    }

    if (this.request) {
      const token = this.request.bearerToken()
      if (token) {
        try {
          const payload = JWT.verify(token) as any
          // Load user from payload (you would typically load from database)
          return payload.user || null
        } catch {
          return null
        }
      }
    }

    return null
  }

  static check(): boolean {
    return this.user !== null && this.user !== undefined
  }

  static async checkAsync(): Promise<boolean> {
    const user = await this.userAsync()
    return user !== null && user !== undefined
  }

  static async attempt(credentials: { email: string; password: string }, userProvider?: (email: string) => Promise<any>): Promise<string | null> {
    const getUser = userProvider || (async () => null)
    const user = await getUser(credentials.email)

    if (!user) {
      return null
    }

    const passwordMatches = await Hash.check(credentials.password, user.password)

    if (!passwordMatches) {
      return null
    }

    this.user = user
    const token = JWT.sign({ userId: user.id, email: user.email })

    return token
  }

  static login(user: any): string {
    this.user = user
    const token = JWT.sign({ userId: user.id, email: user.email || user.email })
    return token
  }

  static logout(): void {
    this.user = undefined
  }

  static async guard(name?: string): Promise<Auth> {
    // Multi-guard support can be implemented here
    return this
  }

  static id(): string | number | undefined {
    return this.user?.id
  }

  static guest(): boolean {
    return !this.check()
  }
}

