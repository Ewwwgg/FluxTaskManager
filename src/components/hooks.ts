import { useSyncExternalStore } from 'react'
import { flux } from '../flux'
import { words } from '../i18n'

export const useTasks = () => useSyncExternalStore(flux.taskStore.subscribe, flux.taskStore.getSnapshot)
export const useUsers = () => useSyncExternalStore(flux.userStore.subscribe, flux.userStore.getSnapshot)
export const useSettings = () => useSyncExternalStore(flux.settingsStore.subscribe, flux.settingsStore.getSnapshot)
export function useWords() {
  const { language } = useSettings()
  return { t: words(language), language }
}
