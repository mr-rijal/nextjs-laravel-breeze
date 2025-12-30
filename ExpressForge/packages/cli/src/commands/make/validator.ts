import { BaseCommand } from '../BaseCommand'
import * as path from 'path'

export class MakeValidatorCommand extends BaseCommand {
  async handle(name: string, options: any): Promise<void> {
    const appPath = this.getAppPath()
    const validatorsPath = path.join(appPath, 'Validators')
    this.ensureDirectory(validatorsPath)

    const className = this.getClassName(name)
    const fileName = this.getFileName(name)
    const filePath = path.join(validatorsPath, `${fileName}.ts`)

    if (this.fileExists(filePath)) {
      this.error(`Validator ${className} already exists!`)
      return
    }

    const stub = this.getValidatorStub()
    const content = this.replaceStub(stub, {
      className,
      schemaName: this.getSchemaName(name),
    })

    this.writeFile(filePath, content)
    this.success(`Validator ${className} created successfully!`)
    this.info(`File: ${filePath}`)
  }

  private getClassName(name: string): string {
    const parts = name.split('/')
    const lastPart = parts[parts.length - 1]
    return lastPart.endsWith('Validator')
      ? lastPart
      : `${this.pascalCase(lastPart)}Validator`
  }

  private getFileName(name: string): string {
    return this.getClassName(name)
  }

  private getSchemaName(name: string): string {
    const parts = name.split('/')
    const lastPart = parts[parts.length - 1]
    const baseName = lastPart.endsWith('Validator')
      ? lastPart.replace('Validator', '')
      : this.pascalCase(lastPart)
    return `${baseName}Schema`
  }

  private getValidatorStub(): string {
    return `import { z } from '@expressforge/validation'

export const {{schemaName}} = z.object({
  // Add your validation rules here
  // Example:
  // email: z.string().email('Invalid email format'),
  // password: z.string().min(8, 'Password must be at least 8 characters'),
})
`
  }

  private pascalCase(str: string): string {
    return str
      .split(/[-_\s]+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join('')
  }
}

