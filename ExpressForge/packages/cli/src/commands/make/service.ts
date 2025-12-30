import { BaseCommand } from '../BaseCommand'
import * as path from 'path'

export class MakeServiceCommand extends BaseCommand {
  async handle(name: string, options: any): Promise<void> {
    const appPath = this.getAppPath()
    const servicesPath = path.join(appPath, 'Services')
    this.ensureDirectory(servicesPath)

    const className = this.getClassName(name)
    const fileName = this.getFileName(name)
    const filePath = path.join(servicesPath, `${fileName}.ts`)

    if (this.fileExists(filePath)) {
      this.error(`Service ${className} already exists!`)
      return
    }

    const stub = this.getServiceStub()
    const content = this.replaceStub(stub, {
      className,
    })

    this.writeFile(filePath, content)
    this.success(`Service ${className} created successfully!`)
    this.info(`File: ${filePath}`)
  }

  private getClassName(name: string): string {
    const parts = name.split('/')
    const lastPart = parts[parts.length - 1]
    return lastPart.endsWith('Service')
      ? lastPart
      : `${this.pascalCase(lastPart)}Service`
  }

  private getFileName(name: string): string {
    return this.getClassName(name)
  }

  private getServiceStub(): string {
    return `export class {{className}} {
  // Add your service methods here
  
  async example() {
    // Service logic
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

