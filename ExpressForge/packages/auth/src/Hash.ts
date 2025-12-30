import * as bcrypt from 'bcrypt'

export class Hash {
  static async make(value: string, rounds: number = 10): Promise<string> {
    return bcrypt.hash(value, rounds)
  }

  static async check(value: string, hashedValue: string): Promise<boolean> {
    return bcrypt.compare(value, hashedValue)
  }

  static needsRehash(hashedValue: string, rounds: number = 10): boolean {
    const parts = hashedValue.split('$')
    if (parts.length !== 4) {
      return true
    }
    const cost = parseInt(parts[2], 10)
    return cost !== rounds
  }
}

