import type { Settings, Task, TaskSnapshot } from './types'

export function selectTasks(snapshot: TaskSnapshot, language: Settings['language']): Task[] {
  const locale = language === 'uk' ? 'uk-UA' : 'en-US'
  const query = snapshot.query.trim().normalize('NFC').toLocaleLowerCase(locale)
  const collator = new Intl.Collator(locale, { sensitivity: 'base', numeric: true })
  return snapshot.tasks
    .filter((task) => snapshot.filter === 'all' || task.status === snapshot.filter)
    .filter((task) => !query || `${task.title} ${task.description}`.normalize('NFC').toLocaleLowerCase(locale).includes(query))
    .sort((left, right) => {
      if (snapshot.sort === 'title-asc') return collator.compare(left.title, right.title)
      const byDate = Date.parse(left.createdAt) - Date.parse(right.createdAt)
      return snapshot.sort === 'date-asc' ? byDate : -byDate
    })
}
