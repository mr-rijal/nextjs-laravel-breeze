import { BaseCommand } from '../BaseCommand'
import * as path from 'path'
import * as fs from 'fs-extra'

export class MakeMigrationCommand extends BaseCommand {
  async handle(name: string, options: any): Promise<void> {
    const migrationsPath = 'database/migrations'
    this.ensureDirectory(migrationsPath)

    const timestamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0]
    const fileName = `${timestamp}_${this.snakeCase(name)}.ts`
    const filePath = path.join(migrationsPath, fileName)

    if (this.fileExists(filePath)) {
      this.error(`Migration ${fileName} already exists!`)
      return
    }

    const stub = this.getMigrationStub()
    const content = this.replaceStub(stub, {
      className: this.getClassName(name),
      name: this.snakeCase(name),
    })

    this.writeFile(filePath, content)
    this.success(`Migration ${fileName} created successfully!`)
    this.info(`File: ${filePath}`)
    this.info('Note: This is a TypeScript migration. Use Prisma for actual migrations.')
  }

  private getClassName(name: string): string {
    const parts = this.snakeCase(name).split('_')
    return parts.map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join('')
  }

  private snakeCase(str: string): string {
    return str
      .replace(/([a-z])([A-Z])/g, '$1_$2')
      .replace(/[\s-]+/g, '_')
      .toLowerCase()
  }

  private getMigrationStub(): string {
    return `// Migration: {{name}}
// Generated at: ${new Date().toISOString()}

export async function up() {
  // Add your migration logic here
  // Example:
  // await db.client.$executeRaw\`CREATE TABLE ...\`
}

export async function down() {
  // Add your rollback logic here
  // Example:
  // await db.client.$executeRaw\`DROP TABLE ...\`
}
`
  }
}

