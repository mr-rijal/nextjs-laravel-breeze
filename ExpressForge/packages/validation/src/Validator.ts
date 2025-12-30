import { z, ZodError } from 'zod'

export class Validator {
  static async validate<T extends z.ZodTypeAny>(
    schema: T,
    data: any
  ): Promise<z.infer<T>> {
    try {
      return await schema.parseAsync(data)
    } catch (error) {
      if (error instanceof ZodError) {
        const errors: Record<string, string[]> = {}
        error.errors.forEach((err) => {
          const path = err.path.join('.') || 'root'
          if (!errors[path]) {
            errors[path] = []
          }
          errors[path].push(err.message)
        })
        throw new ValidationException('Validation failed', errors)
      }
      throw error
    }
  }

  static validateSync<T extends z.ZodTypeAny>(schema: T, data: any): z.infer<T> {
    try {
      return schema.parse(data)
    } catch (error) {
      if (error instanceof ZodError) {
        const errors: Record<string, string[]> = {}
        error.errors.forEach((err) => {
          const path = err.path.join('.') || 'root'
          if (!errors[path]) {
            errors[path] = []
          }
          errors[path].push(err.message)
        })
        throw new ValidationException('Validation failed', errors)
      }
      throw error
    }
  }
}

export class ValidationException extends Error {
  constructor(message: string, public errors: Record<string, string[]>) {
    super(message)
    this.name = 'ValidationException'
  }
}

