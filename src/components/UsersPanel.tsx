import { useState, type FormEvent } from 'react'
import { flux } from '../flux'
import type { User } from '../flux/types'
import { errorLabel } from '../i18n'
import { useUsers, useWords } from './hooks'
import Icon from './Icon'
import Modal from './Modal'

export default function UsersPanel() {
  const { t, language } = useWords()
  const users = useUsers()
  const [name, setName] = useState('')
  const [issue, setIssue] = useState('')
  const [target, setTarget] = useState<User | null>(null)
  function add(event: FormEvent) {
    event.preventDefault()
    try { flux.actions.addUser(name); setName(''); setIssue('') }
    catch (error) { setIssue(errorLabel(error, language)) }
  }
  return <>
    <header className="page-head"><div><p className="eyebrow">IT STEP <span>·</span> CLASSIC FLUX</p><h1>{t.users}</h1><p className="subtitle">{t.membersDesc}</p></div></header>
    <section className="panel page-panel" aria-labelledby="users-title">
      <h2 id="users-title">{t.members}</h2>
      <form className="member-form" onSubmit={add} noValidate>
        <div><label htmlFor="new-user" className="form-label">{t.name}</label>
        <input className="form-control" id="new-user" value={name} required maxLength={80} onChange={e => setName(e.currentTarget.value)} /></div>
        <button type="submit" className="btn btn-primary"><Icon name="plus" />{t.addUser}</button>
      </form>
      {issue && <div className="alert alert-danger" role="alert">{issue}</div>}
      {users.length ? <ul className="member-list">{users.map(user => <li key={user.id}>
        <span className="avatar" aria-hidden="true">{user.name.trim()[0]?.toLocaleUpperCase()}</span><strong>{user.name}</strong>
        <button type="button" className="icon-btn danger" aria-label={t.removeUser + ': ' + user.name} title={t.removeUser} onClick={() => setTarget(user)}><Icon name="trash" /></button>
      </li>)}</ul> : <p>{t.noUsers}</p>}
    </section>
    {target && <Modal title={t.removeUser} onClose={() => setTarget(null)}>
      <p className="confirm-copy"><strong>{target.name}</strong><br />{t.removeUserQuestion}</p>
      <div className="dialog-actions"><button type="button" className="btn btn-outline-secondary" onClick={() => setTarget(null)}>{t.cancel}</button>
      <button type="button" className="btn btn-danger" onClick={() => { flux.actions.removeUser(target.id); setTarget(null) }}>{t.removeUser}</button></div>
    </Modal>}
  </>
}
