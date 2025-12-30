import express, { Express, Request, Response, NextFunction } from 'express'
import { Server } from 'http'
import { ServiceProvider, ApplicationConfig, Middleware, MiddlewareFunction } from './types'
import { Router } from './Router'
import { Container } from './Container'
import { ServiceProvider as BaseServiceProvider } from './ServiceProvider'

export class Application {
  private _app: Express
  private _server?: Server
  private _config: ApplicationConfig = {}
  private _serviceProviders: ServiceProvider[] = []
  private _globalMiddleware: (Middleware | MiddlewareFunction)[] = []
  private _booted: boolean = false

  constructor(config?: ApplicationConfig) {
    this._app = express()
    this._config = {
      name: 'ExpressForge',
      env: process.env.NODE_ENV || 'development',
      port: parseInt(process.env.PORT || '3000'),
      url: process.env.APP_URL || 'http://localhost:3000',
      timezone: 'UTC',
      locale: 'en',
      ...config,
    }

    // Bind application to container
    Container.instance('Application', this)
    Container.singleton('Router', () => Router.getInstance())
  }

  get app(): Express {
    return this._app
  }

  config<T = any>(key: string, defaultValue?: T): T {
    const keys = key.split('.')
    let value: any = this._config

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k]
      } else {
        return defaultValue as T
      }
    }

    return (value as T) || (defaultValue as T)
  }

  loadConfig(path: string): this {
    try {
      const config = require(path)
      this._config = { ...this._config, ...(config.default || config) }
    } catch (error: any) {
      console.warn(`Failed to load config from ${path}:`, error.message)
    }
    return this
  }

  register(provider: ServiceProvider | typeof BaseServiceProvider): this {
    if (typeof provider === 'function') {
      const instance = new provider(this)
      this._serviceProviders.push(instance)
      instance.register()
    } else {
      this._serviceProviders.push(provider)
      provider.register()
    }
    return this
  }

  async boot(): Promise<this> {
    if (this._booted) {
      return this
    }

    // Boot all service providers
    for (const provider of this._serviceProviders) {
      await provider.boot()
    }

    // Register routes
    const router = Router.getInstance()
    router.registerRoutes()

    this._booted = true
    return this
  }

  use(middleware: Middleware | MiddlewareFunction | express.RequestHandler): this {
    if (typeof middleware === 'function') {
      this._app.use(middleware as express.RequestHandler)
    } else if ('handle' in middleware) {
      this._app.use((req: Request, res: Response, next: NextFunction) => {
        return middleware.handle(req as any, res as any, next)
      })
    }
    return this
  }

  useGlobal(...middleware: (Middleware | MiddlewareFunction)[]): this {
    this._globalMiddleware.push(...middleware)
    for (const mw of middleware) {
      this.use(mw)
    }
    return this
  }

  loadRoutes(path: string): this {
    try {
      require(path)
    } catch (error) {
      console.warn(`Failed to load routes from ${path}:`, error)
    }
    return this
  }

  router(): Router {
    return Router.getInstance()
  }

  listen(port?: number, callback?: () => void): Server {
    const listenPort = port || this.config<number>('port') || 3000

    this._server = this._app.listen(listenPort, () => {
      if (callback) {
        callback()
      } else {
        console.log(`Server running on http://localhost:${listenPort}`)
      }
    })

    return this._server
  }

  async close(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this._server) {
        resolve()
        return
      }

      this._server.close((err) => {
        if (err) {
          reject(err)
        } else {
          resolve()
        }
      })
    })
  }

  bind(key: string, factory: () => any): void {
    Container.bind(key, factory)
  }

  singleton(key: string, factory: () => any): void {
    Container.singleton(key, factory)
  }

  resolve<T = any>(key: string): T {
    return Container.resolve<T>(key)
  }
}

