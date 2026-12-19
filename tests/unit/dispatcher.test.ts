import { describe, expect, it, vi } from 'vitest'
import { Dispatcher } from '../../src/flux/Dispatcher'

type Event = { type: 'FIRST' | 'SECOND'; value: number }

describe('Класичний Dispatcher', () => {
  it('доставляє той самий Action усім підписаним Store у порядку реєстрації і логує його', () => {
    const order: string[] = []
    const logger = vi.fn((action: Event) => order.push('log:' + action.type))
    const dispatcher = new Dispatcher<Event>(logger)
    dispatcher.register(() => order.push('tasks'))
    dispatcher.register(() => order.push('users'))
    const action: Event = { type: 'FIRST', value: 7 }
    dispatcher.dispatch(action)
    expect(order).toEqual(['log:FIRST', 'tasks', 'users'])
    expect(logger.mock.calls[0][0]).toBe(action)
  })

  it('підтримує відписку обробників і не дублює їх', () => {
    const dispatcher = new Dispatcher<Event>(() => {})
    const listener = vi.fn()
    const stop = dispatcher.register(listener)
    dispatcher.register(listener)
    dispatcher.dispatch({ type: 'FIRST', value: 8 })
    stop()
    stop()
    dispatcher.dispatch({ type: 'SECOND', value: 3 })
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('відхиляє повторний dispatch до завершення поточного і відновлює роботу після помилки', () => {
    const dispatcher = new Dispatcher<Event>(() => {})
    const stop = dispatcher.register(() => dispatcher.dispatch({ type: 'SECOND', value: 0 }))
    expect(() => dispatcher.dispatch({ type: 'FIRST', value: 8 })).toThrow('nestedDispatch')
    stop()
    expect(() => dispatcher.dispatch({ type: 'FIRST', value: 8 })).not.toThrow()
  })
})
