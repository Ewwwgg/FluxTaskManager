import { useState } from 'react'
import { flux } from '../flux'
import { selectTasks } from '../flux/selectors'
import type { Filter, Sort, Task } from '../flux/types'
import { statuses } from '../i18n'
import { useTasks, useUsers, useWords } from './hooks'
import Icon from './Icon'
import Modal from './Modal'
import TaskForm from './TaskForm'

function TaskStats() {
  const { tasks } = useTasks()
  const { t } = useWords()
  const data = [{ name: t.total, count: tasks.length, icon: 'tasks', color: 'iris' }, ...statuses.map((status, idx) =>
    ({ name: t[status], count: tasks.filter(task => task.status === status).length, icon: ['point','clock','check'][idx], color: ['slate','pastel','mint'][idx] }))]
  return <div className="stat-grid">{data.map(item => <article className="stat-card" key={item.name}>
    <span className={'stat-icon ' + item.color}><Icon name={item.icon} size={18} /></span>
    <strong>{item.count}</strong><span>{item.name}</span>
  </article>)}</div>
}

function TaskControls() {
  const { t } = useWords()
  const { query, filter, sort } = useTasks()
  return <div className="toolbar">
    <div className="search-wrap"><Icon name="search" /><input type="search" className="form-control" aria-label={t.search} placeholder={t.search} value={query} onChange={e => flux.actions.setQuery(e.currentTarget.value)} /></div>
    <select className="form-select" aria-label={t.filter} value={filter} onChange={e => flux.actions.setFilter(e.currentTarget.value as Filter)}>
      <option value="all">{t.allStatuses}</option>{statuses.map(status => <option key={status} value={status}>{t[status]}</option>)}
    </select>
    <select className="form-select" aria-label={t.sort} value={sort} onChange={e => flux.actions.setSort(e.currentTarget.value as Sort)}>
      <option value="date-desc">{t.newest}</option><option value="date-asc">{t.oldest}</option><option value="title-asc">{t.alpha}</option>
    </select>
  </div>
}

function TaskTable({ edit, remove }: { edit: (task: Task) => void; remove: (task: Task) => void }) {
  const { t, language } = useWords()
  const snapshot = useTasks()
  const users = useUsers()
  const tasks = selectTasks(snapshot, language)
  const formatter = new Intl.DateTimeFormat(language === 'uk' ? 'uk-UA' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
  if (!tasks.length) return <div className="empty-state"><div className="stat-icon iris"><Icon name="tasks" /></div><p>{snapshot.tasks.length ? t.noMatch : t.empty}</p></div>
  return <>
    <div className="table-frame"><table className="data-table">
      <thead><tr><th scope="col">{t.title}</th><th scope="col">{t.status}</th><th scope="col">{t.assignee}</th><th scope="col">{t.created}</th><th scope="col">{t.actions}</th></tr></thead>
      <tbody>{tasks.map(task => {
        const user = users.find(person => person.id === task.assigneeId)
        return <tr key={task.id}>
          <th scope="row"><strong>{task.title}</strong>{task.description && <small>{task.description}</small>}</th>
          <td><span className={'status-pill ' + task.status}>{t[task.status]}</span></td>
          <td><div className="assignee">{user ? <><span className="avatar" aria-hidden="true">{user.name.trim()[0]?.toLocaleUpperCase()}</span>{user.name}</> : t.notAssigned}</div></td>
          <td><time dateTime={task.createdAt}>{formatter.format(new Date(task.createdAt))}</time></td>
          <td><div className="row-actions">
            <button type="button" className="icon-btn" aria-label={t.edit + ': ' + task.title} title={t.edit} onClick={() => edit(task)}><Icon name="edit" size={17} /></button>
            <button type="button" className="icon-btn danger" aria-label={t.remove + ': ' + task.title} title={t.remove} onClick={() => remove(task)}><Icon name="trash" size={17} /></button>
          </div></td>
        </tr>
      })}</tbody>
    </table></div>
    <div className="table-footer">{t.showing} {tasks.length} {t.from} {snapshot.tasks.length}</div>
  </>
}

function TaskHistory({ clear }: { clear: () => void }) {
  const { t } = useWords()
  const { canUndo, canRedo, loading, tasks } = useTasks()
  return <div className="history">
    <button type="button" aria-label={t.undo} title={t.undo} className="btn btn-secondary-soft" disabled={!canUndo || loading} onClick={() => flux.actions.undo()}><Icon name="undo" /> <span>{t.undo}</span></button>
    <button type="button" aria-label={t.redo} title={t.redo} className="btn btn-secondary-soft" disabled={!canRedo || loading} onClick={() => flux.actions.redo()}><Icon name="redo" /> <span>{t.redo}</span></button>
    <button type="button" className="btn btn-secondary-soft" disabled={!tasks.length || loading} onClick={clear}><Icon name="trash" /> {t.clear}</button>
  </div>
}

function LoadStatus() {
  const { loading, error } = useTasks()
  const { t } = useWords()
  if (loading) return <div className="loading" role="status"><span className="spinner-border spinner-border-sm" aria-hidden="true" />{t.loading}</div>
  if (error) return <div className="alert alert-danger load-alert" role="alert"><span>{t.failed}</span>
    <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => void flux.actions.loadTasks()}>{t.retry}</button>
  </div>
  return null
}

type Panel = { kind: 'new' | 'clear' } | { kind: 'edit' | 'delete'; task: Task }
export default function TaskBoard() {
  const { t } = useWords()
  const { loading } = useTasks()
  const [panel, setPanel] = useState<Panel | null>(null)
  const [notice, setNotice] = useState(false)
  const open = (next: Panel) => { setNotice(false); setPanel(next) }
  const close = () => setPanel(null)
  const saved = () => { close(); setNotice(true) }

  return <>
    <header className="page-head">
      <div><p className="eyebrow">IT STEP <span>·</span> CLASSIC FLUX</p><h1>{t.tasks}</h1><p className="subtitle">{t.hint}</p></div>
      <div className="page-actions">
        <button type="button" className="btn btn-secondary-soft" disabled={loading} onClick={() => { setNotice(false); void flux.actions.loadTasks() }}><Icon name="reload" /> {t.fetch}</button>
        <button type="button" className="btn btn-primary" disabled={loading} onClick={() => open({kind:'new'})}><Icon name="plus" /> {t.newTask}</button>
      </div>
    </header>
    <TaskStats />
    <section className="panel" aria-labelledby="task-list-title">
      <div className="panel-head"><h2 id="task-list-title">{t.taskList}</h2><TaskHistory clear={() => open({kind:'clear'})} /></div>
      <TaskControls />
      <LoadStatus />
      {!loading && <TaskTable edit={task => open({kind:'edit', task})} remove={task => open({kind:'delete', task})} />}
    </section>
    {notice && <div className="save-toast" role="status"><Icon name="check" /> {t.saved}<button type="button" className="icon-btn" aria-label={t.close} onClick={() => setNotice(false)}>×</button></div>}
    {(panel?.kind === 'new' || panel?.kind === 'edit') && <TaskForm key={panel.kind === 'edit' ? panel.task.id : 'new'}
      task={panel.kind === 'edit' ? panel.task : undefined} onClose={close} onSaved={saved} />}
    {(panel?.kind === 'delete' || panel?.kind === 'clear') && <Modal title={panel.kind === 'delete' ? t.deleteTask : t.clear} onClose={close}>
      <p className="confirm-copy">{panel.kind === 'delete' ? <><strong>{panel.task.title}</strong><br />{t.deleteQuestion}</> : t.clearQuestion}</p>
      <div className="dialog-actions"><button type="button" className="btn btn-outline-secondary" onClick={close}>{t.cancel}</button>
      <button type="button" className="btn btn-danger" onClick={() => { if (panel.kind === 'delete') flux.actions.deleteTask(panel.task.id); else flux.actions.clearTasks(); saved() }}>
        {panel.kind === 'delete' ? t.deleteTask : t.clear}
      </button></div>
    </Modal>}
  </>
}
