import { Request as ExpressRequest } from 'express'

export class Request {
  private _request: ExpressRequest

  constructor(request: ExpressRequest) {
    this._request = request
  }

  get raw(): ExpressRequest {
    return this._request
  }

  get body(): any {
    return this._request.body || {}
  }

  get query(): any {
    return this._request.query || {}
  }

  get params(): any {
    return this._request.params || {}
  }

  get headers(): any {
    return this._request.headers || {}
  }

  get user(): any {
    return (this._request as any).user
  }

  set user(value: any) {
    ;(this._request as any).user = value
  }

  all(): Record<string, any> {
    return {
      ...this.body,
      ...this.query,
      ...this.params,
    }
  }

  only(...keys: string[]): Record<string, any> {
    const all = this.all()
    const result: Record<string, any> = {}

    for (const key of keys) {
      if (key in all) {
        result[key] = all[key]
      }
    }

    return result
  }

  except(...keys: string[]): Record<string, any> {
    const all = this.all()
    const result: Record<string, any> = {}
    const excludeSet = new Set(keys)

    for (const key in all) {
      if (!excludeSet.has(key)) {
        result[key] = all[key]
      }
    }

    return result
  }

  get(key: string, defaultValue?: any): any {
    const all = this.all()
    return key in all ? all[key] : defaultValue
  }

  has(key: string): boolean {
    return key in this.all()
  }

  input(key: string, defaultValue?: any): any {
    if (key in this.body) {
      return this.body[key]
    }
    if (key in this.query) {
      return this.query[key]
    }
    return defaultValue
  }

  async validate<T = any>(schema: any): Promise<T> {
    // Validation will be implemented by the validation package
    // This is a placeholder that can be extended
    if (typeof schema?.parseAsync === 'function') {
      try {
        const data = this.all()
        return await schema.parseAsync(data)
      } catch (error: any) {
        if (error?.errors && Array.isArray(error.errors)) {
          const errors: Record<string, string[]> = {}
          error.errors.forEach((err: any) => {
            const path = err.path?.join('.') || 'unknown'
            if (!errors[path]) {
              errors[path] = []
            }
            errors[path].push(err.message || 'Validation failed')
          })
          throw new ValidationError('Validation failed', errors)
        }
        throw error
      }
    }
    throw new Error('Invalid schema provided. Schema must have a parseAsync method.')
  }

  file(key: string): Express.Multer.File | null {
    return (this._request as any).files?.[key]?.[0] || (this._request as any).file || null
  }

  hasFile(key: string): boolean {
    return this.file(key) !== null
  }

  header(key: string): string | undefined {
    return this.headers[key.toLowerCase()] as string | undefined
  }

  bearerToken(): string | null {
    const authHeader = this.header('authorization')
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7)
    }
    return null
  }

  url(): string {
    return this._request.url
  }

  fullUrl(): string {
    const protocol = this._request.protocol
    const host = this._request.get('host')
    const url = this._request.url
    return `${protocol}://${host}${url}`
  }

  path(): string {
    return this._request.path
  }

  isJson(): boolean {
    return this.header('content-type')?.includes('application/json') || false
  }

  expectsJson(): boolean {
    return this.isJson() || this.wantsJson()
  }

  wantsJson(): boolean {
    return this.header('accept')?.includes('application/json') || false
  }
}

export class ValidationError extends Error {
  constructor(message: string, public errors: Record<string, string[]>) {
    super(message)
    this.name = 'ValidationError'
  }
}

