import type { Dispatcher } from '../Dispatcher'
import type { Action, Settings } from '../types'
import { BaseStore } from './BaseStore'

export class SettingsStore extends BaseStore<Settings> {
  constructor(dispatcher: Dispatcher<Action>, initialSettings: Settings = { theme: 'light', language: 'uk' }) {
    super(Object.freeze({ ...initialSettings }))
    dispatcher.register(this.onAction)
  }

  private readonly onAction = (action: Action) => {
    const settings = this.getSnapshot()
    if (action.type === 'SETTINGS_THEME' && action.theme !== settings.theme)
      this.emit(Object.freeze({ ...settings, theme: action.theme }))
    if (action.type === 'SETTINGS_LANGUAGE' && action.language !== settings.language)
      this.emit(Object.freeze({ ...settings, language: action.language }))
  }
}
