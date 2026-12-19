export abstract class BaseStore<S> {
  private readonly listeners = new Set<() => void>()

  protected constructor(private snapshot: S) {}

  readonly getSnapshot = (): S => this.snapshot

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }

  protected emit(snapshot: S) {
    if (Object.is(snapshot, this.snapshot)) return
    this.snapshot = snapshot
    for (const listener of [...this.listeners]) listener()
  }
}
