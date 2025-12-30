import { Request, Response, NextFunction } from 'express'
import { Handler, RouteOptions } from './types'
import { Router } from './Router'

export class Route {
  private _path: string
  private _method: string
  private _handlers: Handler[]
  private _name?: string
  private _middleware: (string | Function)[] = []

  constructor(path: string, method: string, handlers: Handler[]) {
    this._path = path
    this._method = method.toLowerCase()
    this._handlers = handlers
  }

  get path(): string {
    return this._path
  }

  get method(): string {
    return this._method
  }

  get handlers(): Handler[] {
    return this._handlers
  }

  name(value: string): this {
    this._name = value
    return this
  }

  getName(): string | undefined {
    return this._name
  }

  middleware(...middleware: (string | Function)[]): this {
    this._middleware.push(...middleware)
    return this
  }

  getMiddleware(): (string | Function)[] {
    return this._middleware
  }

  static group(options: RouteOptions, callback: () => void): void {
    const router = Router.getInstance()
    router.group(options, callback)
  }

  static get(path: string, ...handlers: Handler[]): Route {
    const router = Router.getInstance()
    return router.get(path, ...handlers)
  }

  static post(path: string, ...handlers: Handler[]): Route {
    const router = Router.getInstance()
    return router.post(path, ...handlers)
  }

  static put(path: string, ...handlers: Handler[]): Route {
    const router = Router.getInstance()
    return router.put(path, ...handlers)
  }

  static patch(path: string, ...handlers: Handler[]): Route {
    const router = Router.getInstance()
    return router.patch(path, ...handlers)
  }

  static delete(path: string, ...handlers: Handler[]): Route {
    const router = Router.getInstance()
    return router.delete(path, ...handlers)
  }

  static resource(path: string, controller: any, options?: { only?: string[]; except?: string[] }): void {
    const router = Router.getInstance()
    router.resource(path, controller, options)
  }

  static apiResource(path: string, controller: any, options?: { only?: string[]; except?: string[] }): void {
    const router = Router.getInstance()
    router.apiResource(path, controller, options)
  }
}

