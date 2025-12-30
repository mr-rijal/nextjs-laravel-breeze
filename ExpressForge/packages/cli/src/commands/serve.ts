import { BaseCommand } from '../BaseCommand'
import { spawn } from 'child_process'
import * as path from 'path'
import * as fs from 'fs-extra'

export class ServeCommand extends BaseCommand {
  async handle(options: any): Promise<void> {
    const port = options.port || 3000
    const host = options.host || 'localhost'

    // Check if server file exists
    const serverFiles = ['src/server.ts', 'server.ts', 'dist/server.js']
    let serverFile = null

    for (const file of serverFiles) {
      if (fs.existsSync(file)) {
        serverFile = file
        break
      }
    }

    if (!serverFile) {
      this.error('Server file not found. Please create src/server.ts')
      return
    }

    this.info(`Starting development server on http://${host}:${port}`)

    // Use tsx for TypeScript files, node for JS files
    const isTypeScript = serverFile.endsWith('.ts')
    const command = isTypeScript ? 'tsx' : 'node'
    const args = isTypeScript
      ? ['watch', serverFile]
      : [serverFile]

    // Set environment variables
    process.env.PORT = port.toString()
    process.env.HOST = host

    const child = spawn(command, args, {
      stdio: 'inherit',
      shell: true,
    })

    child.on('error', (error) => {
      this.error(`Failed to start server: ${error.message}`)
      if (isTypeScript && error.message.includes('tsx')) {
        this.info('Install tsx: pnpm add -D tsx')
      }
    })

    process.on('SIGINT', () => {
      child.kill()
      process.exit(0)
    })
  }
}

