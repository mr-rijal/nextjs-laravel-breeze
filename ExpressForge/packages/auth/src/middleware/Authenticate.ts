import type { Middleware, Request, Response, NextFunction } from '@expressforge/core'
import { JWT } from '../JWT'
import { Auth } from '../Auth'

export class Authenticate implements Middleware {
  async handle(request: Request, response: Response, next: NextFunction): Promise<void> {
    const token = request.bearerToken()

    if (!token) {
      response.status(401).json({ message: 'Unauthenticated' })
      return
    }

    try {
      const payload = JWT.verify(token) as any
      // You would typically load the user from database here
      request.user = payload // In real implementation: await User.find(payload.userId)
      Auth.setRequest(request as any)
      next()
    } catch (error) {
      response.status(401).json({ message: 'Invalid token' })
    }
  }
}

