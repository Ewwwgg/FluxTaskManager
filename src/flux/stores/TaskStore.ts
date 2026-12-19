import type { Dispatcher } from '../Dispatcher'
import type { Action, Task, TaskSnapshot } from '../types'
import { BaseStore } from './BaseStore'

const HISTORY_LIMIT = 100
const immutable = (tasks: readonly Task[]): readonly Task[] =>
  Object.freeze(tasks.map((task) => Object.freeze({ ...task })))

function sameTasks(a: readonly Task[], b: readonly Task[]) {
  return a.length === b.length && a.every((task, i) => {
    const other = b[i]
    return task.id === other.id && task.title === other.title
      && task.description === other.description && task.status === other.status
      && task.assigneeId === other.assigneeId && task.createdAt === other.createdAt
  })
}

export class TaskStore extends BaseStore<TaskSnapshot> {
  private readonly past: (readonly Task[])[] = []
  private readonly future: (readonly Task[])[] = []
  private requestId = 0
  private hasLoaded = false

  constructor(dispatcher: Dispatcher<Action>, initialTasks: readonly Task[] = []) {
    super(Object.freeze({
      tasks: immutable(initialTasks), filter: 'all', query: '', sort: 'date-desc',
      loading: false, error: null, canUndo: false, canRedo: false,
    }))
    dispatcher.register(this.onAction)
  }

  private publish(changes: Partial<TaskSnapshot>) {
    const current = this.getSnapshot()
    const next = {
      ...current,
      ...changes,
      canUndo: this.past.length > 0,
      canRedo: this.future.length > 0,
    }
    if ((Object.keys(next) as (keyof TaskSnapshot)[]).every((key) => next[key] === current[key])) return
    this.emit(Object.freeze(next))
  }

  private replace(tasks: readonly Task[], changes: Partial<TaskSnapshot> = {}) {
    const current = this.getSnapshot().tasks
    if (sameTasks(current, tasks)) {
      this.publish(changes)
      return
    }
    this.past.push(current)
    if (this.past.length > HISTORY_LIMIT) this.past.shift()
    this.future.length = 0
    this.publish({ ...changes, tasks: immutable(tasks) })
  }

  private readonly onAction = (action: Action): void => {
    const { tasks } = this.getSnapshot()
    switch (action.type) {
      case 'TASK_ADD':
        if (!tasks.some(({ id }) => id === action.task.id)) this.replace([...tasks, action.task])
        break
      case 'TASK_UPDATE':
        this.replace(tasks.map((task) => task.id === action.id ? { ...task, ...action.input } : task))
        break
      case 'TASK_DELETE':
        this.replace(tasks.filter(({ id }) => id !== action.id))
        break
      case 'TASK_CLEAR': this.replace([]); break
      case 'TASK_UNDO': {
        const previous = this.past.pop()
        if (previous) { this.future.push(tasks); this.publish({ tasks: previous }) }
        break
      }
      case 'TASK_REDO': {
        const next = this.future.pop()
        if (next) { this.past.push(tasks); this.publish({ tasks: next }) }
        break
      }
      case 'TASK_FILTER': this.publish({ filter: action.filter }); break
      case 'TASK_QUERY': this.publish({ query: action.query }); break
      case 'TASK_SORT': this.publish({ sort: action.sort }); break
      case 'TASK_LOAD_START':
        this.requestId = action.requestId
        this.publish({ loading: true, error: null })
        break
      case 'TASK_LOAD_SUCCESS':
        if (action.requestId === this.requestId) {
          const firstLoad = !this.hasLoaded
          this.hasLoaded = true
          if (firstLoad && !tasks.length && !this.past.length && !this.future.length)
            this.publish({ tasks: immutable(action.tasks), loading: false, error: null })
          else this.replace(action.tasks, { loading: false, error: null })
        }
        break
      case 'TASK_LOAD_FAILURE':
        if (action.requestId === this.requestId) this.publish({ loading: false, error: action.error })
        break
    }
  }
}
