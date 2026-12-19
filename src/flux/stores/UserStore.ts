import type { Dispatcher } from '../Dispatcher'
import type { Action, User } from '../types'
import { BaseStore } from './BaseStore'

export const DEMO_USERS: readonly User[] = Object.freeze([
  Object.freeze({ id: 'u1', name: 'Олена Коваль' }),
  Object.freeze({ id: 'u2', name: 'Максим Шевченко' }),
  Object.freeze({ id: 'u3', name: 'Ірина Бондар' }),
])

export class UserStore extends BaseStore<readonly User[]> {
  constructor(dispatcher: Dispatcher<Action>, initialUsers: readonly User[] = DEMO_USERS) {
    super(Object.freeze(initialUsers.map((user) => Object.freeze({ ...user }))))
    dispatcher.register(this.onAction)
  }

  private readonly onAction = (action: Action) => {
    const users = this.getSnapshot()
    switch (action.type) {
      case 'USER_ADD':
        if (!users.some(({ id }) => id === action.user.id)) this.emit(Object.freeze([...users, Object.freeze({ ...action.user })]))
        break
      case 'USER_REMOVE':
        if (users.some(({ id }) => id === action.id)) this.emit(Object.freeze(users.filter(({ id }) => id !== action.id)))
        break
    }
  }
}
