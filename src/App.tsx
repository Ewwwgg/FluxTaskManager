import { useEffect, useState } from 'react'
import { flux } from './flux'
import { useSettings, useWords } from './components/hooks'
import Icon from './components/Icon'
import TaskBoard from './components/TaskBoard'
import UsersPanel from './components/UsersPanel'
import SettingsPanel from './components/SettingsPanel'

const tabs = ['tasks', 'users', 'settings'] as const
let didLoad = false

export default function App() {
  const { t } = useWords()
  const { theme, language } = useSettings()
  const [tab, setTab] = useState<typeof tabs[number]>('tasks')

  useEffect(() => {
    document.documentElement.dataset.bsTheme = theme
    document.documentElement.lang = language
  }, [theme, language])
  useEffect(() => {
    if (!didLoad) { didLoad = true; void flux.actions.loadTasks() }
  }, [])

  return <div className="flux-layout">
    <a href="#main-content" className="skip-link">{t.skip}</a>
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Icon name="logo" size={24} /></span><div><strong>FluxTask</strong><small>MANAGER</small></div></div>
      <nav aria-label={t.workspace} className="menu"><p>{t.workspace}</p>{tabs.map(item => <button key={item}
        type="button" className={'menu-link ' + (item === tab ? 'active' : '')} aria-current={item === tab ? 'page' : undefined}
        onClick={() => setTab(item)}><Icon name={item} />{t[item]}</button>)}</nav>
      <div className="sidebar-foot"><span aria-hidden="true" /> <b>Action → Dispatcher → Store</b></div>
    </aside>
    <main id="main-content" className="main">
      {tab === 'tasks' && <TaskBoard />}{tab === 'users' && <UsersPanel />}{tab === 'settings' && <SettingsPanel />}
    </main>
  </div>
}
