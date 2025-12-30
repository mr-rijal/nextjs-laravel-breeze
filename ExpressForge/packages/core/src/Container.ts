type Factory<T = any> = () => T | Promise<T>
type Binding<T = any> = {
  factory: Factory<T>
  singleton: boolean
  instance?: T
}

export class Container {
  private static bindings: Map<string, Binding> = new Map()

  static bind<T = any>(key: string, factory: Factory<T>): void {
    this.bindings.set(key, {
      factory,
      singleton: false,
    })
  }

  static singleton<T = any>(key: string, factory: Factory<T>): void {
    this.bindings.set(key, {
      factory,
      singleton: true,
    })
  }

  static resolve<T = any>(key: string): T {
    const binding = this.bindings.get(key)

    if (!binding) {
      throw new Error(`No binding found for key: ${key}`)
    }

    if (binding.singleton) {
      if (!binding.instance) {
        const result = binding.factory()
        if (result instanceof Promise) {
          throw new Error(
            `Singleton binding for ${key} returned a promise. Use resolveAsync instead.`
          )
        }
        binding.instance = result
      }
      return binding.instance as T
    }

    const result = binding.factory()
    if (result instanceof Promise) {
      throw new Error(`Binding for ${key} returned a promise. Use resolveAsync instead.`)
    }
    return result as T
  }

  static async resolveAsync<T = any>(key: string): Promise<T> {
    const binding = this.bindings.get(key)

    if (!binding) {
      throw new Error(`No binding found for key: ${key}`)
    }

    if (binding.singleton) {
      if (!binding.instance) {
        binding.instance = await binding.factory()
      }
      return binding.instance as T
    }

    return (await binding.factory()) as T
  }

  static has(key: string): boolean {
    return this.bindings.has(key)
  }

  static unbind(key: string): void {
    this.bindings.delete(key)
  }

  static clear(): void {
    this.bindings.clear()
  }

  static instance(key: string, instance: any): void {
    this.bindings.set(key, {
      factory: () => instance,
      singleton: true,
      instance,
    })
  }
}

