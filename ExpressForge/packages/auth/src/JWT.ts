import * as jwt from 'jsonwebtoken'

export interface JWTConfig {
  secret: string
  expiresIn?: string | number
  issuer?: string
  audience?: string
}

export class JWT {
  private static defaultConfig: JWTConfig = {
    secret: process.env.JWT_SECRET || 'your-secret-key',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  }

  static config(config: Partial<JWTConfig>): void {
    this.defaultConfig = { ...this.defaultConfig, ...config }
  }

  static sign(payload: object, config?: Partial<JWTConfig>): string {
    const finalConfig = { ...this.defaultConfig, ...config }
    const options: jwt.SignOptions = {
      expiresIn: finalConfig.expiresIn,
    }

    if (finalConfig.issuer) {
      options.issuer = finalConfig.issuer
    }

    if (finalConfig.audience) {
      options.audience = finalConfig.audience
    }

    return jwt.sign(payload, finalConfig.secret, options)
  }

  static verify(token: string, config?: Partial<JWTConfig>): object | string {
    const finalConfig = { ...this.defaultConfig, ...config }
    const options: jwt.VerifyOptions = {}

    if (finalConfig.issuer) {
      options.issuer = finalConfig.issuer
    }

    if (finalConfig.audience) {
      options.audience = finalConfig.audience
    }

    return jwt.verify(token, finalConfig.secret, options)
  }

  static decode(token: string): object | string | null {
    return jwt.decode(token)
  }
}

