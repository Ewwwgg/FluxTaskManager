import type { Settings, Task } from './flux/types'

const uk = {
  subtitle: 'Єдиний простір для командної роботи.', workspace: 'РОБОЧИЙ ПРОСТІР', tasks: 'Завдання', users: 'Користувачі', settings: 'Налаштування',
  newTask: 'Нове завдання', editTask: 'Редагувати завдання', title: 'Назва', description: 'Опис', status: 'Статус', assignee: 'Виконавець',
  addTask: 'Додати завдання', save: 'Зберегти зміни', cancel: 'Скасувати', close: 'Закрити', edit: 'Редагувати', remove: 'Видалити',
  deleteTask: 'Видалити завдання', deleteQuestion: 'Видалити це завдання? Дію можна скасувати в історії.',
  clear: 'Очистити список', clearQuestion: 'Видалити всі завдання? Дію можна скасувати в історії.',
  undo: 'Скасувати дію', redo: 'Повторити дію', fetch: 'Завантажити з API', retry: 'Спробувати ще раз',
  loading: 'Завантаження завдань…', failed: 'Не вдалося завантажити завдання.',
  search: 'Пошук завдань', filter: 'Фільтр за статусом', sort: 'Сортування', allStatuses: 'Усі статуси', newest: 'Спочатку нові',
  oldest: 'Спочатку старі', alpha: 'За назвою (А–Я)', created: 'Створено', notAssigned: 'Без виконавця', actions: 'Дії',
  total: 'Усього завдань', todo: 'До виконання', inProgress: 'У роботі', done: 'Виконано', taskList: 'Список завдань',
  noMatch: 'За цими умовами завдань немає.', empty: 'Список завдань порожній.', showing: 'Показано', from: 'із',
  theme: 'Тема', language: 'Мова', light: 'Світла', dark: 'Темна', settingsDesc: 'Налаштуйте вигляд інтерфейсу та мову робочого простору.',
  name: 'Ім’я користувача', addUser: 'Додати користувача', noUsers: 'Користувачів поки немає.', members: 'Учасники команди',
  membersDesc: 'Додавайте людей, яким можна призначати завдання.', removeUser: 'Видалити користувача',
  removeUserQuestion: 'Видалити користувача? Його завдання залишаться в списку.', skip: 'Перейти до вмісту',
  invalidTitle: 'Введіть назву завдання (до 100 символів).', invalidDescription: 'Скоротіть опис до 1000 символів.',
  invalidUser: 'Введіть ім’я користувача.', duplicateUser: 'Користувач із таким ім’ям уже є.',
  genericError: 'Не вдалося виконати дію.', saved: 'Зміни збережено.', hint: 'Керуйте завданнями, стежте за прогресом і розподіляйте роботу.',
} as const

const en: { [K in keyof typeof uk]: string } = {
  subtitle: 'One workspace for teamwork.', workspace: 'WORKSPACE', tasks: 'Tasks', users: 'Users', settings: 'Settings',
  newTask: 'New task', editTask: 'Edit task', title: 'Title', description: 'Description', status: 'Status', assignee: 'Assignee',
  addTask: 'Add task', save: 'Save changes', cancel: 'Cancel', close: 'Close', edit: 'Edit', remove: 'Delete',
  deleteTask: 'Delete task', deleteQuestion: 'Delete this task? You can undo this action.',
  clear: 'Clear task list', clearQuestion: 'Delete every task? You can undo this action.',
  undo: 'Undo', redo: 'Redo', fetch: 'Load from API', retry: 'Try again',
  loading: 'Loading tasks…', failed: 'Could not load tasks.',
  search: 'Search tasks', filter: 'Filter by status', sort: 'Sort', allStatuses: 'All statuses', newest: 'Newest first',
  oldest: 'Oldest first', alpha: 'By name (A–Z)', created: 'Created', notAssigned: 'Unassigned', actions: 'Actions',
  total: 'Total tasks', todo: 'To do', inProgress: 'In progress', done: 'Done', taskList: 'Task list',
  noMatch: 'No tasks match these settings.', empty: 'No tasks yet.', showing: 'Showing', from: 'of',
  theme: 'Theme', language: 'Language', light: 'Light', dark: 'Dark', settingsDesc: 'Customize the appearance and language of your workspace.',
  name: 'User name', addUser: 'Add user', noUsers: 'No users yet.', members: 'Team members',
  membersDesc: 'Add people you can assign to tasks.', removeUser: 'Delete user',
  removeUserQuestion: 'Delete this user? Their tasks will remain in the list.', skip: 'Skip to content',
  invalidTitle: 'Enter a task title (up to 100 characters).', invalidDescription: 'Shorten the description to 1000 characters.',
  invalidUser: 'Enter a user name.', duplicateUser: 'A user with this name already exists.',
  genericError: 'Could not complete the action.', saved: 'Changes saved.', hint: 'Manage tasks, track progress, and assign work to your team.',
}

export const words = (language: Settings['language']) => language === 'uk' ? uk : en
export const statuses: Task['status'][] = ['todo', 'inProgress', 'done']
export function errorLabel(issue: unknown, language: Settings['language']) {
  const t = words(language)
  if (issue instanceof Error && ['invalidTitle', 'invalidDescription', 'invalidUser', 'duplicateUser'].includes(issue.message)) {
    return t[issue.message as 'invalidTitle' | 'invalidDescription' | 'invalidUser' | 'duplicateUser']
  }
  return t.genericError
}
