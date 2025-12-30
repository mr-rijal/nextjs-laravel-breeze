import { BaseCommand } from '../BaseCommand'
import * as path from 'path'

export class MakeMiddlewareCommand extends BaseCommand {
  async handle(name: string, options: any): Promise<void> {
    const appPath = this.getAppPath()
    const middlewarePath = path.join(appPath, 'Middleware')
    this.ensureDirectory(middlewarePath)

    const className = this.getClassName(name)
    const fileName = this.getFileName(name)
    const filePath = path.join(middlewarePath, `${fileName}.ts`)

    if (this.fileExists(filePath)) {
      this.error(`Middleware ${className} already exists!`)
      return
    }

    const stub = this.getMiddlewareStub()
    const content = this.replaceStub(stub, {
      className,
    })

    this.writeFile(filePath, content)
    this.success(`Middleware ${className} created successfully!`)
    this.info(`File: ${filePath}`)
  }

  private getClassName(name: string): string {
    const parts = name.split('/')
    const lastPart = parts[parts.length - 1]
    return lastPart.endsWith('Middleware')
      ? lastPart
      : `${this.pascalCase(lastPart)}Middleware`
  }

  private getFileName(name: string): string {
    return this.getClassName(name)
  }

  private getMiddlewareStub(): string {
    return `import { Middleware } from '@expressforge/core'
import type { Request, Response, NextFunction } from '@expressforge/core'

export class {{className}} implements Middleware {
  async handle(request: Request, response: Response, next: NextFunction, ...args: any[]) {
    // Add your middleware logic here
    
    // Example: Check authentication
    // if (!request.user) {
    //   return response.unauthorized('Unauthenticated')
    // }
    
    next()
  }
}
`
  }

  private pascalCase(str: string): string {
    return str
      .split(/[-_\s]+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join('')
  }
}

