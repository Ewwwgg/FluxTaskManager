import type { Dispatcher } from './Dispatcher'
import { SORTS, STATUSES } from './types'
import type { Action, Filter, Settings, Sort, Task, TaskInput } from './types'

export type Fetcher = (path: string) => Promise<Pick<Response, 'ok' | 'json'>>

interface Options {
  fetcher: Fetcher
  id: () => string
  now: () => Date
}

export function validateTaskInput(input: TaskInput): TaskInput {
  const title = typeof input.title === 'string' ? input.title.trim() : ''
  if (!title || title.length > 100) throw new Error('invalidTitle')
  if (typeof input.description !== 'string' || input.description.length > 1000)
    throw new Error('invalidDescription')
  if (!STATUSES.includes(input.status)) throw new Error('invalidStatus')
  if (input.assigneeId !== null && (typeof input.assigneeId !== 'string' || !input.assigneeId.trim()))
    throw new Error('invalidUser')
  return {
    title, description: input.description.trim(), status: input.status,
    assigneeId: input.assigneeId === null ? null : input.assigneeId.trim(),
  }
}

function decodeTasks(value: unknown): Task[] {
  const rows = Array.isArray(value)
    ? value
    : value && typeof value === 'object' && 'tasks' in value ? value.tasks : undefined
  if (!Array.isArray(rows)) throw new Error('invalidResponse')
  const seen = new Set<string>()
  return rows.map((row: unknown) => {
    if (!row || typeof row !== 'object') throw new Error('invalidResponse')
    const task = row as Partial<Task>
    if (typeof task.id !== 'string' || !task.id.trim() || seen.has(task.id)
      || typeof task.createdAt !== 'string' || !Number.isFinite(Date.parse(task.createdAt)))
      throw new Error('invalidResponse')
    seen.add(task.id)
    return { id: task.id, createdAt: task.createdAt, ...validateTaskInput(task as TaskInput) }
  })
}

export function createActions(dispatcher: Dispatcher<Action>, options: Options) {
  let nextRequest = 0
  return {
    addTask(input: TaskInput) {
      dispatcher.dispatch({
        type: 'TASK_ADD',
        task: { ...validateTaskInput(input), id: options.id(), createdAt: options.now().toISOString() },
      })
    },
    updateTask(id: string, input: TaskInput) {
      dispatcher.dispatch({ type: 'TASK_UPDATE', id, input: validateTaskInput(input) })
    },
    deleteTask(id: string) { dispatcher.dispatch({ type: 'TASK_DELETE', id }) },
    clearTasks() { dispatcher.dispatch({ type: 'TASK_CLEAR' }) },
    undo() { dispatcher.dispatch({ type: 'TASK_UNDO' }) },
    redo() { dispatcher.dispatch({ type: 'TASK_REDO' }) },
    setFilter(filter: Filter) {
      if (filter !== 'all' && !STATUSES.includes(filter)) throw new Error('invalidFilter')
      dispatcher.dispatch({ type: 'TASK_FILTER', filter })
    },
    setQuery(query: string) { dispatcher.dispatch({ type: 'TASK_QUERY', query }) },
    setSort(sort: Sort) {
      if (!SORTS.includes(sort)) throw new Error('invalidSort')
      dispatcher.dispatch({ type: 'TASK_SORT', sort })
    },
    async loadTasks(path = '/api/tasks') {
      const requestId = ++nextRequest
      dispatcher.dispatch({ type: 'TASK_LOAD_START', requestId, path })
      let tasks: Task[]
      try {
        const response = await options.fetcher(path)
        if (!response.ok) throw new Error('httpError')
        tasks = decodeTasks(await response.json())
      } catch {
        dispatcher.dispatch({ type: 'TASK_LOAD_FAILURE', requestId, error: 'loadFailed' })
        return
      }
      dispatcher.dispatch({ type: 'TASK_LOAD_SUCCESS', requestId, tasks })
    },
    addUser(name: string) {
      const clean = typeof name === 'string' ? name.trim() : ''
      if (!clean || clean.length > 80) throw new Error('invalidUser')
      dispatcher.dispatch({ type: 'USER_ADD', user: { id: options.id(), name: clean } })
    },
    removeUser(id: string) { dispatcher.dispatch({ type: 'USER_REMOVE', id }) },
    setTheme(theme: Settings['theme']) {
      if (theme !== 'light' && theme !== 'dark') throw new Error('invalidTheme')
      dispatcher.dispatch({ type: 'SETTINGS_THEME', theme })
    },
    setLanguage(language: Settings['language']) {
      if (language !== 'uk' && language !== 'en') throw new Error('invalidLanguage')
      dispatcher.dispatch({ type: 'SETTINGS_LANGUAGE', language })
    },
  }
}
