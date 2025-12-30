import { BaseCommand } from '../BaseCommand'
import * as path from 'path'

export class MakeModelCommand extends BaseCommand {
  async handle(name: string, options: any): Promise<void> {
    const appPath = this.getAppPath()
    const modelsPath = path.join(appPath, 'Models')
    this.ensureDirectory(modelsPath)

    const className = this.getClassName(name)
    const fileName = this.getFileName(name)
    const filePath = path.join(modelsPath, `${fileName}.ts`)

    if (this.fileExists(filePath)) {
      this.error(`Model ${className} already exists!`)
      return
    }

    const stub = this.getModelStub()
    const content = this.replaceStub(stub, {
      className,
      tableName: this.getTableName(name),
    })

    this.writeFile(filePath, content)
    this.success(`Model ${className} created successfully!`)
    this.info(`File: ${filePath}`)

    if (options.migration) {
      this.info('Run: forge make:migration create_' + this.getTableName(name) + '_table')
    }
  }

  private getClassName(name: string): string {
    const parts = name.split('/')
    const lastPart = parts[parts.length - 1]
    return this.pascalCase(lastPart)
  }

  private getFileName(name: string): string {
    return this.getClassName(name)
  }

  private getTableName(name: string): string {
    const parts = name.split('/')
    const lastPart = parts[parts.length - 1]
    return this.pluralize(this.snakeCase(lastPart))
  }

  private getModelStub(): string {
    return `import { Model } from '@expressforge/database'

export class {{className}} extends Model {
  protected static tableName = '{{tableName}}'
  protected static primaryKey = 'id'
  protected static timestamps = true

  // Lifecycle hooks
  protected async beforeCreate() {
    // Called before creating
  }

  protected async afterCreate() {
    // Called after creating
  }

  protected async beforeUpdate() {
    // Called before updating
  }

  protected async afterUpdate() {
    // Called after updating
  }

  protected async beforeDelete() {
    // Called before deleting
  }

  protected async afterDelete() {
    // Called after deleting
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

  private snakeCase(str: string): string {
    return str
      .replace(/([a-z])([A-Z])/g, '$1_$2')
      .replace(/[\s-]+/g, '_')
      .toLowerCase()
  }

  private pluralize(str: string): string {
    // Simple pluralization
    if (str.endsWith('y')) {
      return str.slice(0, -1) + 'ies'
    }
    if (str.endsWith('s') || str.endsWith('x') || str.endsWith('z') || str.endsWith('ch') || str.endsWith('sh')) {
      return str + 'es'
    }
    return str + 's'
  }
}

