import { createActions } from './actions'
import type { Fetcher } from './actions'
import { Dispatcher } from './Dispatcher'
import { SettingsStore } from './stores/SettingsStore'
import { TaskStore } from './stores/TaskStore'
import { UserStore } from './stores/UserStore'
import type { Action, Settings, Task, User } from './types'

interface FluxOptions {
  logger?: (action: Action) => void
  fetcher?: Fetcher
  id?: () => string
  now?: () => Date
  initialTasks?: readonly Task[]
  initialUsers?: readonly User[]
  initialSettings?: Settings
}

let idCounter = 0
const nextId = () => globalThis.crypto?.randomUUID?.() ?? `local-${Date.now().toString(36)}-${++idCounter}`

export function createFlux(options: FluxOptions = {}) {
  const dispatcher = new Dispatcher<Action>(options.logger)
  const taskStore = new TaskStore(dispatcher, options.initialTasks)
  const userStore = new UserStore(dispatcher, options.initialUsers)
  const settingsStore = new SettingsStore(dispatcher, options.initialSettings)
  const actions = createActions(dispatcher, {
    fetcher: options.fetcher ?? ((path) => fetch(path)),
    id: options.id ?? nextId,
    now: options.now ?? (() => new Date()),
  })
  return { dispatcher, taskStore, userStore, settingsStore, actions }
}

export const flux = createFlux()
