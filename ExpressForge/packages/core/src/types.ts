import type { Request as ExpressRequest, Response as ExpressResponse, NextFunction } from 'express'

export interface Request extends ExpressRequest {
  user?: any
}

export interface Response extends ExpressResponse {}

export type MiddlewareFunction = (
  request: Request,
  response: Response,
  next: NextFunction
) => void | Promise<void>

export interface Middleware {
  handle(request: Request, response: Response, next: NextFunction, ...args: any[]): void | Promise<void>
}

export type Handler = string | MiddlewareFunction | Middleware | Controller

export interface RouteOptions {
  prefix?: string
  middleware?: (Middleware | MiddlewareFunction | string)[]
  namespace?: string
  name?: string
}

export interface Controller {
  [key: string]: any
}

export interface ServiceProvider {
  register(app: any): void | Promise<void>
  boot(app: any): void | Promise<void>
}

export interface ApplicationConfig {
  name?: string
  env?: string
  port?: number
  url?: string
  timezone?: string
  locale?: string
}

// Forward declaration - Application will be imported where needed
