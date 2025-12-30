export class Env {
  private static cache: Record<string, any> = {}

  static get(key: string, defaultValue?: any): any {
    if (key in this.cache) {
      return this.cache[key]
    }

    const value = process.env[key]

    if (value === undefined) {
      return defaultValue
    }

    // Auto-cast common types
    if (value === 'true' || value === 'false') {
      this.cache[key] = value === 'true'
      return this.cache[key]
    }

    if (!isNaN(Number(value)) && value.trim() !== '') {
      this.cache[key] = Number(value)
      return this.cache[key]
    }

    this.cache[key] = value
    return this.cache[key]
  }

  static string(key: string, defaultValue?: string): string {
    const value = this.get(key, defaultValue)
    return String(value)
  }

  static number(key: string, defaultValue?: number): number {
    const value = this.get(key, defaultValue)
    const parsed = Number(value)
    return isNaN(parsed) ? (defaultValue ?? 0) : parsed
  }

  static boolean(key: string, defaultValue?: boolean): boolean {
    const value = this.get(key, defaultValue)
    if (typeof value === 'boolean') return value
    if (typeof value === 'string') {
      const lower = value.toLowerCase()
      return lower === 'true' || lower === '1' || lower === 'yes' || lower === 'on'
    }
    return Boolean(value)
  }

  static array(key: string, defaultValue?: string[]): string[] {
    const value = this.get(key, defaultValue)
    if (Array.isArray(value)) return value
    if (typeof value === 'string') {
      return value.split(',').map((item) => item.trim()).filter(Boolean)
    }
    return defaultValue || []
  }

  static has(key: string): boolean {
    return key in process.env
  }

  static clearCache(): void {
    this.cache = {}
  }
}

