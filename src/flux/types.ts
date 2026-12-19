export const STATUSES = ['todo', 'inProgress', 'done'] as const
export const SORTS = ['date-desc', 'date-asc', 'title-asc'] as const
export type Status = (typeof STATUSES)[number]
export type Sort = (typeof SORTS)[number]
export type Filter = 'all' | Status

export interface Task {
  readonly id: string
  readonly title: string
  readonly description: string
  readonly status: Status
  readonly assigneeId: string | null
  readonly createdAt: string
}

export type TaskInput = Omit<Task, 'id' | 'createdAt'>

export interface User {
  readonly id: string
  readonly name: string
}

export interface Settings {
  readonly theme: 'light' | 'dark'
  readonly language: 'uk' | 'en'
}

export interface TaskSnapshot {
  readonly tasks: readonly Task[]
  readonly filter: Filter
  readonly query: string
  readonly sort: Sort
  readonly loading: boolean
  readonly error: 'loadFailed' | null
  readonly canUndo: boolean
  readonly canRedo: boolean
}

export type Action =
  | { readonly type: 'TASK_ADD'; readonly task: Task }
  | { readonly type: 'TASK_UPDATE'; readonly id: string; readonly input: TaskInput }
  | { readonly type: 'TASK_DELETE'; readonly id: string }
  | { readonly type: 'TASK_CLEAR' }
  | { readonly type: 'TASK_UNDO' }
  | { readonly type: 'TASK_REDO' }
  | { readonly type: 'TASK_FILTER'; readonly filter: Filter }
  | { readonly type: 'TASK_QUERY'; readonly query: string }
  | { readonly type: 'TASK_SORT'; readonly sort: Sort }
  | { readonly type: 'TASK_LOAD_START'; readonly requestId: number; readonly path: string }
  | { readonly type: 'TASK_LOAD_SUCCESS'; readonly requestId: number; readonly tasks: readonly Task[] }
  | { readonly type: 'TASK_LOAD_FAILURE'; readonly requestId: number; readonly error: 'loadFailed' }
  | { readonly type: 'USER_ADD'; readonly user: User }
  | { readonly type: 'USER_REMOVE'; readonly id: string }
  | { readonly type: 'SETTINGS_THEME'; readonly theme: Settings['theme'] }
  | { readonly type: 'SETTINGS_LANGUAGE'; readonly language: Settings['language'] }
