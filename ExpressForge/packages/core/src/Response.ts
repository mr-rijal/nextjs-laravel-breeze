import { Response as ExpressResponse } from 'express'

export class Response {
  private _response: ExpressResponse

  constructor(response: ExpressResponse) {
    this._response = response
  }

  get raw(): ExpressResponse {
    return this._response
  }

  json(data: any, status: number = 200): this {
    this._response.status(status).json(data)
    return this
  }

  success(data: any, message?: string, status: number = 200): this {
    const payload: any = {
      success: true,
      data,
    }

    if (message) {
      payload.message = message
    }

    return this.json(payload, status)
  }

  error(message: string, status: number = 400, errors?: Record<string, string[]>): this {
    const payload: any = {
      success: false,
      message,
    }

    if (errors) {
      payload.errors = errors
    }

    return this.json(payload, status)
  }

  created(data: any, message?: string): this {
    return this.success(data, message, 201)
  }

  notFound(message: string = 'Resource not found'): this {
    return this.error(message, 404)
  }

  unauthorized(message: string = 'Unauthorized'): this {
    return this.error(message, 401)
  }

  forbidden(message: string = 'Forbidden'): this {
    return this.error(message, 403)
  }

  validationError(errors: Record<string, string[]>, message: string = 'Validation failed'): this {
    return this.error(message, 422, errors)
  }

  noContent(): this {
    this._response.status(204).send()
    return this
  }

  redirect(url: string, status: number = 302): this {
    this._response.redirect(status, url)
    return this
  }

  status(code: number): this {
    this._response.status(code)
    return this
  }

  send(data: any): this {
    this._response.send(data)
    return this
  }

  header(key: string, value: string): this {
    this._response.setHeader(key, value)
    return this
  }

  cookie(name: string, value: string, options?: any): this {
    this._response.cookie(name, value, options)
    return this
  }

  clearCookie(name: string, options?: any): this {
    this._response.clearCookie(name, options)
    return this
  }
}

