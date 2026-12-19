import { describe, expect, it, vi } from 'vitest'
import { createFlux } from '../../src/flux'
import { selectTasks } from '../../src/flux/selectors'
import type { Action, Task, TaskInput } from '../../src/flux/types'
import type { Fetcher } from '../../src/flux/actions'

const cleanInput: TaskInput = { title: 'Перевірити Flux', description: 'Опис', status: 'todo', assigneeId: 'u1' }
const initial: readonly Task[] = [
  { ...cleanInput, id: 'a', title: 'Якість', createdAt: '2026-01-01T08:00:00.000Z' },
  { ...cleanInput, id: 'b', title: 'Архітектура', description: 'Огляд', status: 'done', createdAt: '2026-02-01T08:00:00.000Z' },
]

function setup(overrides: Parameters<typeof createFlux>[0] = {}) {
  let count = 0
  const logger = vi.fn<(action: Action) => void>()
  return {
    logger,
    ...createFlux({ logger, initialTasks: initial, id: () => `id-${++count}`, now: () => new Date('2026-03-01T08:00:00.000Z'), ...overrides }),
  }
}

describe('Actions і TaskStore', () => {
  it('CRUD проходить через Dispatcher і повертає новий незмінний знімок', () => {
    const { actions, taskStore, dispatcher, logger } = setup()
    const dispatch = vi.spyOn(dispatcher, 'dispatch')
    const before = taskStore.getSnapshot()
    actions.addTask({ ...cleanInput, title: '  Зустріч  ' })
    const created = taskStore.getSnapshot().tasks.find(({ id }) => id === 'id-1')
    expect(created).toEqual({ ...cleanInput, title: 'Зустріч', id: 'id-1', createdAt: '2026-03-01T08:00:00.000Z' })
    expect(before.tasks).toHaveLength(2)
    expect(Object.isFrozen(taskStore.getSnapshot())).toBe(true)
    expect(Object.isFrozen(taskStore.getSnapshot().tasks)).toBe(true)
    expect(Object.isFrozen(created)).toBe(true)
    actions.updateTask('id-1', { ...cleanInput, title: 'Дзвінок', status: 'inProgress' })
    expect(taskStore.getSnapshot().tasks.find(({ id }) => id === 'id-1')).toMatchObject({ title: 'Дзвінок', status: 'inProgress' })
    actions.deleteTask('id-1')
    expect(taskStore.getSnapshot().tasks).toEqual(initial)
    expect(dispatch).toHaveBeenCalledTimes(3)
    expect(logger.mock.calls.map(([action]) => action.type)).toEqual(['TASK_ADD', 'TASK_UPDATE', 'TASK_DELETE'])
  })

  it.each([
    ['', 'invalidTitle'], [' \n ', 'invalidTitle'], ['a'.repeat(101), 'invalidTitle'],
  ])('відхиляє назву %j до надсилання Action', (title, message) => {
    const { actions, logger, taskStore } = setup()
    const before = taskStore.getSnapshot()
    expect(() => actions.addTask({ ...cleanInput, title })).toThrow(message)
    expect(() => actions.updateTask('a', { ...cleanInput, title })).toThrow(message)
    expect(() => actions.addUser('  ')).toThrow('invalidUser')
    expect(logger).not.toHaveBeenCalled()
    expect(taskStore.getSnapshot()).toBe(before)
  })

  it('сповіщає двох незалежних слухачів та прибирає лише відписаного', () => {
    const { actions, taskStore } = setup()
    const a = vi.fn()
    const b = vi.fn()
    const stop = taskStore.subscribe(a)
    taskStore.subscribe(b)
    actions.setFilter('done')
    stop()
    actions.setSort('title-asc')
    actions.setSort('title-asc') // такий самий знімок не спричиняє повторного сповіщення
    expect(a).toHaveBeenCalledTimes(1)
    expect(b).toHaveBeenCalledTimes(2)
  })

  it('зберігає фільтр, пошук та сортування у Store і не сортує вихідні дані', () => {
    const { actions, taskStore } = setup()
    const current = () => selectTasks(taskStore.getSnapshot(), 'uk').map(({ id }) => id)
    expect(current()).toEqual(['b', 'a'])
    actions.setSort('date-asc')
    expect(current()).toEqual(['a', 'b'])
    actions.setSort('title-asc')
    expect(current()).toEqual(['b', 'a'])
    actions.setFilter('done')
    actions.setQuery('  оГлЯд ')
    expect(current()).toEqual(['b'])
    actions.setQuery('не існує')
    expect(current()).toEqual([])
    expect(taskStore.getSnapshot()).toMatchObject({ filter: 'done', sort: 'title-asc', canUndo: false })
    expect(taskStore.getSnapshot().tasks).toEqual(initial)
  })

  it('скасовує очищення, повторює його й скидає гілку Redo після нового редагування', () => {
    const { actions, taskStore } = setup()
    actions.clearTasks()
    expect(taskStore.getSnapshot()).toMatchObject({ tasks: [], canUndo: true, canRedo: false })
    actions.undo()
    expect(taskStore.getSnapshot()).toMatchObject({ tasks: initial, canUndo: false, canRedo: true })
    actions.setQuery('Я')
    expect(taskStore.getSnapshot().canRedo).toBe(true)
    actions.redo()
    expect(taskStore.getSnapshot()).toMatchObject({ tasks: [], query: 'Я' })
    actions.undo()
    actions.addTask(cleanInput)
    expect(taskStore.getSnapshot().canRedo).toBe(false)
    actions.redo()
    expect(taskStore.getSnapshot().tasks).toHaveLength(3)
  })

  it('повертає кілька послідовних змін у зворотному порядку', () => {
    const { actions, taskStore } = setup()
    actions.updateTask('a', { ...cleanInput, title: 'Новий заголовок' })
    actions.deleteTask('b')
    actions.undo()
    expect(taskStore.getSnapshot().tasks.map(({ title }) => title)).toEqual(['Новий заголовок', 'Архітектура'])
    actions.undo()
    expect(taskStore.getSnapshot().tasks).toEqual(initial)
    actions.redo()
    actions.redo()
    expect(taskStore.getSnapshot().tasks.map(({ title }) => title)).toEqual(['Новий заголовок'])
  })
})

describe('Спільний Dispatcher та незалежні Store', () => {
  it('зміна списку користувачів не повідомляє TaskStore, налаштування зберігаються окремо', () => {
    const { actions, userStore, settingsStore, taskStore, logger } = setup()
    const tasks = vi.fn()
    const users = vi.fn()
    const settings = vi.fn()
    taskStore.subscribe(tasks)
    userStore.subscribe(users)
    settingsStore.subscribe(settings)
    actions.addUser('  Назар  ')
    expect(userStore.getSnapshot().at(-1)).toEqual({ id: 'id-1', name: 'Назар' })
    actions.removeUser('id-1')
    actions.setTheme('dark')
    actions.setLanguage('en')
    expect(settingsStore.getSnapshot()).toEqual({ theme: 'dark', language: 'en' })
    expect(users).toHaveBeenCalledTimes(2)
    expect(settings).toHaveBeenCalledTimes(2)
    expect(tasks).not.toHaveBeenCalled()
    expect(logger.mock.calls.map(([action]) => action.type)).toEqual(['USER_ADD', 'USER_REMOVE', 'SETTINGS_THEME', 'SETTINGS_LANGUAGE'])
  })
})

const response = (data: unknown, ok = true) => ({ ok, json: async () => data })
type ServerResponse = ReturnType<typeof response>
function deferred() {
  let finish!: (value: ServerResponse) => void
  const promise = new Promise<ServerResponse>((resolve) => { finish = resolve })
  return { promise, finish }
}

describe('Асинхронні Tasks Actions', () => {
  it('перший успішний API-запит наповнює порожній Store без запису в Undo', async () => {
    const fetcher = vi.fn<Fetcher>().mockResolvedValue(response(initial))
    const { actions, taskStore } = setup({ fetcher, initialTasks: [] })
    await actions.loadTasks()
    expect(taskStore.getSnapshot()).toMatchObject({ tasks: initial, canUndo: false })
    actions.clearTasks()
    actions.undo()
    expect(taskStore.getSnapshot()).toMatchObject({ tasks: initial, canUndo: false, canRedo: true })
  })

  it('показує завантаження, за замовчуванням використовує локальний API і створює undo point', async () => {
    const request = deferred()
    const fetcher = vi.fn<Fetcher>().mockReturnValue(request.promise)
    const { actions, logger, taskStore } = setup({ fetcher })
    const pending = actions.loadTasks()
    expect(fetcher).toHaveBeenCalledWith('/api/tasks')
    expect(taskStore.getSnapshot()).toMatchObject({ loading: true, error: null })
    request.finish(response({ tasks: [initial[0]] }))
    await pending
    expect(taskStore.getSnapshot()).toMatchObject({ loading: false, error: null, tasks: [initial[0]], canUndo: true })
    expect(logger.mock.calls.map(([action]) => action.type)).toEqual(['TASK_LOAD_START', 'TASK_LOAD_SUCCESS'])
    actions.undo()
    expect(taskStore.getSnapshot().tasks).toEqual(initial)
  })

  it('зберігає попередні дані при 503, відновлюється через повторне завантаження', async () => {
    const fetcher = vi.fn<Fetcher>().mockResolvedValueOnce(response({}, false)).mockResolvedValueOnce(response(initial))
    const { actions, taskStore } = setup({ fetcher })
    await actions.loadTasks('/api/tasks?fail=1')
    expect(taskStore.getSnapshot()).toMatchObject({ loading: false, error: 'loadFailed', tasks: initial })
    await actions.loadTasks()
    expect(taskStore.getSnapshot()).toMatchObject({ loading: false, error: null, tasks: initial, canUndo: false })
  })

  it('відкидає некоректний JSON і дубльовані ідентифікатори', async () => {
    const fetcher = vi.fn<Fetcher>().mockResolvedValueOnce(response([initial[0], initial[0]]))
      .mockResolvedValueOnce({ ok: true, json: async () => { throw new SyntaxError('bad json') } })
    const { actions, taskStore } = setup({ fetcher })
    await actions.loadTasks()
    expect(taskStore.getSnapshot().error).toBe('loadFailed')
    await actions.loadTasks()
    expect(taskStore.getSnapshot()).toMatchObject({ loading: false, error: 'loadFailed', tasks: initial })
  })

  it('не дозволяє простроченій відповіді замінити результат новішого запиту', async () => {
    const first = deferred()
    const second = deferred()
    const fetcher = vi.fn<Fetcher>().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise)
    const { actions, taskStore } = setup({ fetcher })
    const old = actions.loadTasks('/api/first')
    const latest = actions.loadTasks('/api/latest')
    second.finish(response([initial[1]]))
    await latest
    const captured = taskStore.getSnapshot()
    first.finish(response([], false))
    await old
    expect(taskStore.getSnapshot()).toBe(captured)
    expect(captured).toMatchObject({ tasks: [initial[1]], loading: false, error: null })
  })
})
