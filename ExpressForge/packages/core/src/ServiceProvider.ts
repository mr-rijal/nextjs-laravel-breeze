import { Application } from './Application'

export abstract class ServiceProvider {
  protected app: Application

  constructor(app: Application) {
    this.app = app
  }

  abstract register(): void | Promise<void>

  boot(): void | Promise<void> {
    // Override in subclasses if needed
  }
}

