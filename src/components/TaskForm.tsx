import { useState, type FormEvent } from 'react'
import { flux } from '../flux'
import type { Task, TaskInput } from '../flux/types'
import { errorLabel, statuses } from '../i18n'
import { useUsers, useWords } from './hooks'
import Modal from './Modal'

export default function TaskForm({ task, onClose, onSaved }: { task?: Task; onClose: () => void; onSaved: () => void }) {
  const { t, language } = useWords()
  const users = useUsers()
  const [draft, setDraft] = useState<TaskInput>(task ? { title: task.title, description: task.description, status: task.status, assigneeId: task.assigneeId } : {title: '', description: '', status: 'todo', assigneeId: null})
  const [issue, setIssue] = useState('')
  function save(event: FormEvent) {
    event.preventDefault()
    setIssue('')
    try {
      const normalized = { ...draft, assigneeId: users.some(u => u.id === draft.assigneeId) ? draft.assigneeId : null }
      if (task) flux.actions.updateTask(task.id, normalized)
      else flux.actions.addTask(normalized)
      onSaved()
    } catch (error) { setIssue(errorLabel(error, language)) }
  }
  return <Modal title={task ? t.editTask : t.newTask} onClose={onClose}>
    <form className="flux-form" onSubmit={save} noValidate>
      {issue && <div className="alert alert-danger" role="alert">{issue}</div>}
      <div><label htmlFor="task-title" className="form-label">{t.title}</label>
      <input autoFocus className="form-control" id="task-title" required maxLength={100} value={draft.title} onChange={e => setDraft({...draft,title:e.currentTarget.value})} /></div>
      <div><label htmlFor="task-description" className="form-label">{t.description}</label>
      <textarea className="form-control" id="task-description" rows={3} maxLength={1000} value={draft.description} onChange={e => setDraft({...draft,description:e.currentTarget.value})} /></div>
      <div className="form-grid"><div><label htmlFor="task-status" className="form-label">{t.status}</label>
      <select className="form-select" id="task-status" value={draft.status} onChange={e => setDraft({...draft,status:e.currentTarget.value as Task['status']})}>
        {statuses.map(item => <option key={item} value={item}>{t[item]}</option>)}
      </select></div>
      <div><label htmlFor="task-assignee" className="form-label">{t.assignee}</label>
      <select className="form-select" id="task-assignee" value={draft.assigneeId ?? ''} onChange={e => setDraft({...draft,assigneeId:e.currentTarget.value || null})}>
        <option value="">{t.notAssigned}</option>{users.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
      </select></div></div>
      <div className="dialog-actions"><button type="button" className="btn btn-outline-secondary" onClick={onClose}>{t.cancel}</button>
      <button type="submit" className="btn btn-primary">{task ? t.save : t.addTask}</button></div>
    </form>
  </Modal>
}
