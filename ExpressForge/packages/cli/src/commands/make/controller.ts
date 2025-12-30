import { BaseCommand } from '../BaseCommand'
import * as path from 'path'
import * as fs from 'fs-extra'

export class MakeControllerCommand extends BaseCommand {
  async handle(name: string, options: any): Promise<void> {
    const appPath = this.getAppPath()
    const controllersPath = path.join(appPath, 'Controllers')
    this.ensureDirectory(controllersPath)

    const className = this.getClassName(name)
    const fileName = this.getFileName(name)
    const filePath = path.join(controllersPath, `${fileName}.ts`)

    if (this.fileExists(filePath)) {
      this.error(`Controller ${className} already exists!`)
      return
    }

    let stub = this.getControllerStub(options)
    stub = this.replaceStub(stub, {
      className,
    })

    this.writeFile(filePath, stub)
    this.success(`Controller ${className} created successfully!`)
    this.info(`File: ${filePath}`)
  }

  private getClassName(name: string): string {
    const parts = name.split('/')
    const lastPart = parts[parts.length - 1]
    return lastPart.endsWith('Controller')
      ? lastPart
      : `${this.pascalCase(lastPart)}Controller`
  }

  private getFileName(name: string): string {
    const parts = name.split('/')
    const lastPart = parts[parts.length - 1]
    return lastPart.endsWith('Controller')
      ? lastPart
      : `${this.pascalCase(lastPart)}Controller`
  }

  private getControllerStub(options: any): string {
    if (options.resource || options.api) {
      return this.getResourceControllerStub()
    }
    return this.getBasicControllerStub()
  }

  private getBasicControllerStub(): string {
    return `import { Controller } from '@expressforge/core'
import type { Request, Response } from '@expressforge/core'

export class {{className}} extends Controller {
  async index(req: Request, res: Response) {
    return this.success({ message: 'Hello from {{className}}' })
  }
}
`
  }

  private getResourceControllerStub(): string {
    return `import { Controller } from '@expressforge/core'
import type { Request, Response } from '@expressforge/core'

export class {{className}} extends Controller {
  async index(req: Request, res: Response) {
    // Get all resources
    return this.success({ data: [] })
  }

  async store(req: Request, res: Response) {
    // Create new resource
    const request = this.request(req)
    const data = request.body
    return this.created({ data }, 'Resource created successfully')
  }

  async show(req: Request, res: Response) {
    // Get single resource
    const request = this.request(req)
    const id = request.params.id
    return this.success({ id })
  }

  async update(req: Request, res: Response) {
    // Update resource
    const request = this.request(req)
    const id = request.params.id
    const data = request.body
    return this.success({ id, data }, 'Resource updated successfully')
  }

  async destroy(req: Request, res: Response) {
    // Delete resource
    const request = this.request(req)
    const id = request.params.id
    return this.success(null, 'Resource deleted successfully')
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

