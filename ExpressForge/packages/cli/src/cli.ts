#!/usr/bin/env node

import { Command } from 'commander'
import chalk from 'chalk'
import { MakeControllerCommand } from './commands/make/controller'
import { MakeModelCommand } from './commands/make/model'
import { MakeServiceCommand } from './commands/make/service'
import { MakeMiddlewareCommand } from './commands/make/middleware'
import { MakeValidatorCommand } from './commands/make/validator'
import { MakeMigrationCommand } from './commands/make/migration'
import { ServeCommand } from './commands/serve'
import { BuildCommand } from './commands/build'

const program = new Command()

program
  .name('forge')
  .description('ExpressForge CLI - Laravel-inspired command-line tool')
  .version('0.1.0')

// Make commands
const makeCommand = program
  .command('make')
  .description('Generate various classes')

makeCommand
  .command('controller')
  .description('Create a new controller class')
  .argument('<name>', 'Controller name')
  .option('-r, --resource', 'Generate a resource controller')
  .option('-a, --api', 'Generate an API controller')
  .action(async (name: string, options: any) => {
    const command = new MakeControllerCommand()
    await command.handle(name, options)
  })

makeCommand
  .command('model')
  .description('Create a new model class')
  .argument('<name>', 'Model name')
  .option('-m, --migration', 'Create a migration file')
  .action(async (name: string, options: any) => {
    const command = new MakeModelCommand()
    await command.handle(name, options)
  })

makeCommand
  .command('service')
  .description('Create a new service class')
  .argument('<name>', 'Service name')
  .action(async (name: string, options: any) => {
    const command = new MakeServiceCommand()
    await command.handle(name, options)
  })

makeCommand
  .command('middleware')
  .description('Create a new middleware class')
  .argument('<name>', 'Middleware name')
  .action(async (name: string, options: any) => {
    const command = new MakeMiddlewareCommand()
    await command.handle(name, options)
  })

makeCommand
  .command('validator')
  .description('Create a new validator class')
  .argument('<name>', 'Validator name')
  .action(async (name: string, options: any) => {
    const command = new MakeValidatorCommand()
    await command.handle(name, options)
  })

makeCommand
  .command('migration')
  .description('Create a new migration file')
  .argument('<name>', 'Migration name')
  .action(async (name: string, options: any) => {
    const command = new MakeMigrationCommand()
    await command.handle(name, options)
  })

// Serve command
program
  .command('serve')
  .description('Start the development server')
  .option('-p, --port <port>', 'Port to listen on', '3000')
  .option('-h, --host <host>', 'Host to bind to', 'localhost')
  .action(async (options: any) => {
    const command = new ServeCommand()
    await command.handle(options)
  })

// Build command
program
  .command('build')
  .description('Build the application for production')
  .action(async () => {
    const command = new BuildCommand()
    await command.handle()
  })

// List routes
program
  .command('route:list')
  .description('List all registered routes')
  .action(() => {
    console.log(chalk.yellow('Route listing not yet implemented'))
  })

// Show help if no command
if (process.argv.length === 2) {
  program.help()
}

program.parse(process.argv)
