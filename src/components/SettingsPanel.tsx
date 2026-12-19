import { flux } from '../flux'
import type { Settings } from '../flux/types'
import { useSettings, useWords } from './hooks'
import Icon from './Icon'

export default function SettingsPanel() {
  const { t } = useWords()
  const { theme, language } = useSettings()
  return <>
    <header className="page-head"><div><p className="eyebrow">IT STEP <span>·</span> CLASSIC FLUX</p><h1>{t.settings}</h1><p className="subtitle">{t.settingsDesc}</p></div></header>
    <section className="panel page-panel settings-panel" aria-label={t.settings}>
      <div className="setting-row">
        <span className="stat-icon iris"><Icon name="settings" /></span>
        <label htmlFor="theme" className="form-label">{t.theme}</label>
        <select className="form-select" id="theme" value={theme} onChange={e => flux.actions.setTheme(e.currentTarget.value as Settings['theme'])}>
          <option value="light">{t.light}</option><option value="dark">{t.dark}</option>
        </select>
      </div>
      <div className="setting-row">
        <span className="stat-icon mint" aria-hidden="true">A</span>
        <label htmlFor="language" className="form-label">{t.language}</label>
        <select className="form-select" id="language" value={language} onChange={e => flux.actions.setLanguage(e.currentTarget.value as Settings['language'])}>
          <option value="uk">Українська</option><option value="en">English</option>
        </select>
      </div>
    </section>
  </>
}
