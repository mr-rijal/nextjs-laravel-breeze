import chalk from 'chalk'
import * as fs from 'fs-extra'
import * as path from 'path'

export abstract class BaseCommand {
  protected getAppPath(): string {
    // Look for app directory
    if (fs.existsSync('app')) {
      return 'app'
    }
    if (fs.existsSync('src/app')) {
      return 'src/app'
    }
    return 'app'
  }

  protected getStubPath(stubName: string): string {
    const stubPath = path.join(__dirname, '..', 'stubs', stubName)
    if (fs.existsSync(stubPath)) {
      return stubPath
    }
    // Fallback to default stubs
    return path.join(__dirname, '..', 'stubs', stubName)
  }

  protected getStub(stubName: string): string {
    const stubPath = this.getStubPath(stubName)
    if (fs.existsSync(stubPath)) {
      return fs.readFileSync(stubPath, 'utf-8')
    }
    return this.getDefaultStub(stubName)
  }

  protected getDefaultStub(stubName: string): string {
    // Return default stub content
    return ''
  }

  protected replaceStub(stub: string, replacements: Record<string, string>): string {
    let content = stub
    for (const [key, value] of Object.entries(replacements)) {
      content = content.replace(new RegExp(`{{${key}}}`, 'g'), value)
    }
    return content
  }

  protected ensureDirectory(dir: string): void {
    fs.ensureDirSync(dir)
  }

  protected writeFile(filePath: string, content: string): void {
    fs.writeFileSync(filePath, content, 'utf-8')
  }

  protected fileExists(filePath: string): boolean {
    return fs.existsSync(filePath)
  }

  protected success(message: string): void {
    console.log(chalk.green(`✓ ${message}`))
  }

  protected error(message: string): void {
    console.error(chalk.red(`✗ ${message}`))
  }

  protected info(message: string): void {
    console.log(chalk.blue(`ℹ ${message}`))
  }

  protected warning(message: string): void {
    console.warn(chalk.yellow(`⚠ ${message}`))
  }

  abstract handle(...args: any[]): Promise<void>
}

