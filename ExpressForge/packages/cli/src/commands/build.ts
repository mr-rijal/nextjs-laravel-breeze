import { BaseCommand } from '../BaseCommand'
import { spawn } from 'child_process'
import * as fs from 'fs-extra'

export class BuildCommand extends BaseCommand {
  async handle(): Promise<void> {
    // Check if tsconfig.json exists
    if (!fs.existsSync('tsconfig.json')) {
      this.error('tsconfig.json not found')
      return
    }

    this.info('Building application...')

    const child = spawn('tsc', [], {
      stdio: 'inherit',
      shell: true,
    })

    child.on('error', (error) => {
      this.error(`Build failed: ${error.message}`)
    })

    child.on('close', (code) => {
      if (code === 0) {
        this.success('Build completed successfully!')
        this.info('Output: dist/')
      } else {
        this.error(`Build failed with code ${code}`)
      }
    })
  }
}

