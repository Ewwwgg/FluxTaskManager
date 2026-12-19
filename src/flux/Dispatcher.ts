export class Dispatcher<A extends { readonly type: string }> {
  private readonly handlers = new Set<(action: A) => void>()
  private dispatching = false

  constructor(private readonly logger: (action: A) => void = (action) => {
    console.info('[Flux]', action.type, action)
  }) {}

  register(handler: (action: A) => void): () => void {
    this.handlers.add(handler)
    return () => { this.handlers.delete(handler) }
  }

  dispatch(action: A): void {
    if (this.dispatching) throw new Error('nestedDispatch')
    this.dispatching = true
    try {
      this.logger(action)
      for (const handler of [...this.handlers]) handler(action)
    } finally {
      this.dispatching = false
    }
  }
}
