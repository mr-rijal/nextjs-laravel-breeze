import { Request as CoreRequest, Response as CoreResponse } from './types'
import { Request } from './Request'
import { Response } from './Response'

export abstract class Controller {
  protected request(req: CoreRequest): Request {
    return new Request(req as any)
  }

  protected response(res: CoreResponse): Response {
    return new Response(res as any)
  }

  protected json(data: any, status?: number) {
    return (req: CoreRequest, res: CoreResponse) => {
      return new Response(res as any).json(data, status)
    }
  }

  protected success(data: any, message?: string, status?: number) {
    return (req: CoreRequest, res: CoreResponse) => {
      return new Response(res as any).success(data, message, status)
    }
  }

  protected created(data: any, message?: string) {
    return (req: CoreRequest, res: CoreResponse) => {
      return new Response(res as any).created(data, message)
    }
  }

  protected error(message: string, status?: number, errors?: Record<string, string[]>) {
    return (req: CoreRequest, res: CoreResponse) => {
      return new Response(res as any).error(message, status, errors)
    }
  }

  protected notFound(message?: string) {
    return (req: CoreRequest, res: CoreResponse) => {
      return new Response(res as any).notFound(message)
    }
  }

  protected unauthorized(message?: string) {
    return (req: CoreRequest, res: CoreResponse) => {
      return new Response(res as any).unauthorized(message)
    }
  }

  protected forbidden(message?: string) {
    return (req: CoreRequest, res: CoreResponse) => {
      return new Response(res as any).forbidden(message)
    }
  }

  protected validationError(errors: Record<string, string[]>, message?: string) {
    return (req: CoreRequest, res: CoreResponse) => {
      return new Response(res as any).validationError(errors, message)
    }
  }

  protected redirect(url: string, status?: number) {
    return (req: CoreRequest, res: CoreResponse) => {
      return new Response(res as any).redirect(url, status)
    }
  }

  protected view(template: string, data?: Record<string, any>) {
    return (req: CoreRequest, res: CoreResponse) => {
      // View rendering will be implemented in view package
      return new Response(res as any).json({ template, data })
    }
  }
}

