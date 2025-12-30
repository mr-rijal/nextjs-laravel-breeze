export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

export interface LoggerOptions {
  level?: LogLevel
  prefix?: string
  timestamp?: boolean
}

export class Logger {
  private level: LogLevel
  private prefix: string
  private timestamp: boolean

  constructor(options: LoggerOptions = {}) {
    this.level = options.level ?? LogLevel.INFO
    this.prefix = options.prefix ?? ''
    this.timestamp = options.timestamp ?? true
  }

  private formatMessage(level: string, message: string, ...args: any[]): string {
    const parts: string[] = []

    if (this.timestamp) {
      parts.push(`[${new Date().toISOString()}]`)
    }

    if (this.prefix) {
      parts.push(`[${this.prefix}]`)
    }

    parts.push(`[${level}]`, message)

    return parts.join(' ')
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.level
  }

  debug(message: string, ...args: any[]): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      console.debug(this.formatMessage('DEBUG', message, ...args), ...args)
    }
  }

  info(message: string, ...args: any[]): void {
    if (this.shouldLog(LogLevel.INFO)) {
      console.info(this.formatMessage('INFO', message, ...args), ...args)
    }
  }

  warn(message: string, ...args: any[]): void {
    if (this.shouldLog(LogLevel.WARN)) {
      console.warn(this.formatMessage('WARN', message, ...args), ...args)
    }
  }

  error(message: string, error?: Error | any, ...args: any[]): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      console.error(this.formatMessage('ERROR', message, ...args), ...args)
      if (error instanceof Error) {
        console.error(error.stack)
      }
    }
  }

  setLevel(level: LogLevel): void {
    this.level = level
  }

  setPrefix(prefix: string): void {
    this.prefix = prefix
  }
}

export const logger = new Logger()

