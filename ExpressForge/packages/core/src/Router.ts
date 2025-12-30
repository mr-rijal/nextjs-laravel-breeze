import express, { Router as ExpressRouter, Request, Response, NextFunction } from 'express'
import { Handler, RouteOptions, Controller, Middleware, MiddlewareFunction } from './types'
import { Route } from './Route'
import { Container } from './Container'

interface RouteGroup {
  options: RouteOptions
  routes: Route[]
}

export class Router {
  private static instance: Router
  private _router: ExpressRouter
  private _routes: Route[] = []
  private _groups: RouteGroup[] = []
  private _currentGroup?: RouteOptions
  private _middlewareRegistry: Map<string, Middleware | MiddlewareFunction> = new Map()

  private constructor() {
    this._router = express.Router()
  }

  static getInstance(): Router {
    if (!Router.instance) {
      Router.instance = new Router()
    }
    return Router.instance
  }

  get router(): ExpressRouter {
    return this._router
  }

  get routes(): Route[] {
    return this._routes
  }

  middleware(name: string, middleware: Middleware | MiddlewareFunction): this {
    this._middlewareRegistry.set(name, middleware)
    return this
  }

  private resolveHandler(handler: Handler): Function {
    if (typeof handler === 'function') {
      return handler as Function
    }

    if (typeof handler === 'string') {
      const [controllerName, method] = handler.split('@')
      const controller = Container.resolve<Controller>(controllerName)

      if (!controller || typeof controller[method] !== 'function') {
        throw new Error(`Handler ${handler} not found`)
      }

      return controller[method].bind(controller)
    }

    if ('handle' in handler) {
      return (req: Request, res: Response, next: NextFunction, ...args: any[]) => {
        return (handler as Middleware).handle(req as any, res as any, next, ...args)
      }
    }

    throw new Error(`Invalid handler type`)
  }

  private resolveMiddleware(middleware: string | Middleware | MiddlewareFunction): Function {
    if (typeof middleware === 'string') {
      const registered = this._middlewareRegistry.get(middleware)
      if (!registered) {
        throw new Error(`Middleware ${middleware} not found`)
      }
      return this.resolveMiddleware(registered)
    }

    if (typeof middleware === 'function') {
      return middleware as Function
    }

    if ('handle' in middleware) {
      return (req: Request, res: Response, next: NextFunction, ...args: any[]) => {
        return middleware.handle(req as any, res as any, next, ...args)
      }
    }

    throw new Error(`Invalid middleware type`)
  }

  private createRoute(path: string, method: string, handlers: Handler[]): Route {
    const route = new Route(path, method, handlers)
    this._routes.push(route)
    return route
  }

  private registerRoute(route: Route, options?: RouteOptions): void {
    const prefix = options?.prefix || ''
    const fullPath = prefix + route.path

    const handlers: Function[] = []

    // Add group middleware
    if (options?.middleware) {
      for (const mw of options.middleware) {
        handlers.push(this.resolveMiddleware(mw))
      }
    }

    // Add route-specific middleware
    const routeMiddleware = route.getMiddleware()
    for (const mw of routeMiddleware) {
      if (typeof mw === 'string' || typeof mw === 'function' || ('handle' in mw)) {
        handlers.push(this.resolveMiddleware(mw as string | Middleware | MiddlewareFunction))
      }
    }

    // Add route handlers
    for (const handler of route.handlers) {
      handlers.push(this.resolveHandler(handler))
    }

    // Register with Express router
    ;(this._router as any)[route.method](fullPath, ...handlers)
  }

  get(path: string, ...handlers: Handler[]): Route {
    const route = this.createRoute(path, 'get', handlers)
    const groupOptions = this._currentGroup
    if (groupOptions) {
      this.registerRoute(route, groupOptions)
    } else {
      // Register immediately if not in a group
      this.registerRoute(route)
    }
    return route
  }

  post(path: string, ...handlers: Handler[]): Route {
    const route = this.createRoute(path, 'post', handlers)
    const groupOptions = this._currentGroup
    if (groupOptions) {
      this.registerRoute(route, groupOptions)
    } else {
      this.registerRoute(route)
    }
    return route
  }

  put(path: string, ...handlers: Handler[]): Route {
    const route = this.createRoute(path, 'put', handlers)
    const groupOptions = this._currentGroup
    if (groupOptions) {
      this.registerRoute(route, groupOptions)
    } else {
      this.registerRoute(route)
    }
    return route
  }

  patch(path: string, ...handlers: Handler[]): Route {
    const route = this.createRoute(path, 'patch', handlers)
    const groupOptions = this._currentGroup
    if (groupOptions) {
      this.registerRoute(route, groupOptions)
    } else {
      this.registerRoute(route)
    }
    return route
  }

  delete(path: string, ...handlers: Handler[]): Route {
    const route = this.createRoute(path, 'delete', handlers)
    const groupOptions = this._currentGroup
    if (groupOptions) {
      this.registerRoute(route, groupOptions)
    } else {
      this.registerRoute(route)
    }
    return route
  }

  group(options: RouteOptions, callback: () => void): this {
    const previousGroup = this._currentGroup
    this._currentGroup = {
      ...previousGroup,
      ...options,
      prefix: (previousGroup?.prefix || '') + (options.prefix || ''),
      middleware: [...(previousGroup?.middleware || []), ...(options.middleware || [])],
    }

    callback()

    this._currentGroup = previousGroup
    return this
  }

  resource(path: string, controller: Controller, options?: { only?: string[]; except?: string[] }): this {
    const methods = ['index', 'store', 'show', 'update', 'destroy']
    let allowedMethods = methods

    if (options?.only) {
      allowedMethods = methods.filter((m) => options.only!.includes(m))
    } else if (options?.except) {
      allowedMethods = methods.filter((m) => !options.except!.includes(m))
    }

    const idPath = `${path}/:id`

    if (allowedMethods.includes('index')) {
      this.get(path, controller, 'index')
    }
    if (allowedMethods.includes('store')) {
      this.post(path, controller, 'store')
    }
    if (allowedMethods.includes('show')) {
      this.get(idPath, controller, 'show')
    }
    if (allowedMethods.includes('update')) {
      this.put(idPath, controller, 'update')
      this.patch(idPath, controller, 'update')
    }
    if (allowedMethods.includes('destroy')) {
      this.delete(idPath, controller, 'destroy')
    }

    return this
  }

  apiResource(path: string, controller: Controller, options?: { only?: string[]; except?: string[] }): this {
    return this.resource(path, controller, options)
  }

  registerRoutes(): void {
    // Register all routes that weren't registered in groups
    for (const route of this._routes) {
      if (!this._currentGroup) {
        this.registerRoute(route)
      }
    }
  }

  clear(): void {
    this._routes = []
    this._groups = []
    this._currentGroup = undefined
    this._router = express.Router()
  }
}

