# FluxTaskManager

Навчальний менеджер завдань IT STEP на React, TypeScript, Vite та Bootstrap. UI українською за замовчуванням; можна ввімкнути English і темну тему. Проєкт використовує класичний **Flux** із власним Dispatcher, без Redux і Zustand.

![Робочий екран FluxTaskManager](Screenshots/Flux_App.png)

## Запуск

Потрібен Node.js 22 або новіший. З кореня проєкту:

```bash
npm ci
npm run dev
```

Відкрийте **http://127.0.0.1:5173**. Одна команда запускає Vite і локальний HTTP API. Для зібраної версії:

```bash
npm run build
npm run preview
```

Відкрийте **http://127.0.0.1:4173**. API за замовчуванням слухає порт 43101 лише на loopback. Порти можна змінити змінними `FLUX_WEB_PORT` та `FLUX_API_PORT`. Команда `npm run api` запускає лише API для окремої перевірки:

- `GET /api/health` — перевірка доступності.
- `GET /api/tasks` — шість демонстраційних завдань.
- `GET /api/tasks?delay=850` — реальна HTTP-відповідь із затримкою (мілісекунди, максимум 2500).
- `GET /api/tasks?fail=1` — справжня навчальна відповідь HTTP 503 для перевірки стану помилки.

## Як працює Flux

```text
Компонент → Action Creator → Dispatcher → TaskStore / UserStore / SettingsStore
Компонент ← useSyncExternalStore / subscribe ← повідомлення відповідного Store
```

Компоненти не записують стан у Store напряму. Action Creator перевіряє введення, Dispatcher доставляє дію всім Store, а кожен Store обробляє лише потрібні йому типи. Статистика, список та інструменти незалежно читають той самий Store. Для асинхронного завантаження Action Creator надсилає окремі дії початку, успіху й помилки. Якщо одночасно надіслано кілька запитів, стан змінює лише найновіший. Помилка не видаляє вже завантажені записи.

Історія зберігає до 100 змін списку. Скасування й повторення стосуються створення, редагування, видалення, очищення та повторного імпорту зміненого списку з API. Перший успішний імпорт у порожній реєстр є початковим станом. Пошук, фільтр, сортування, користувачі й налаштування мають незалежний стан і не змінюються через Undo/Redo. Якщо виконавця видалено, у списку його завдання відображаються як непризначені.

## Усі 20 завдань

| № | Що реалізовано | Файл або модуль |
|---:|---|---|
| 1 | Завдання зберігаються в TaskStore, створення через `TASK_ADD` | `src/flux/stores/TaskStore.ts`, `src/flux/actions.ts` |
| 2 | Один Dispatcher передає дії; компоненти не змінюють Store безпосередньо | `src/flux/Dispatcher.ts`, `src/flux/index.ts` |
| 3 | Отримання snapshot, підписка, відписка та сповіщення | `src/flux/stores/BaseStore.ts` |
| 4 | Дії створення, видалення та оновлення | `src/flux/actions.ts`, `src/flux/types.ts` |
| 5 | Автоматичне оновлення React після змін Store, відписка при демонтажі | `src/components/hooks.ts`, `src/components/TaskBoard.tsx` |
| 6 | Пошук і фільтрація за статусом; стан у TaskStore | `src/flux/selectors.ts`, `src/flux/stores/TaskStore.ts` |
| 7 | Незалежні TaskStore та UserStore зі спільним Dispatcher | `src/flux/index.ts`, `src/flux/stores/UserStore.ts` |
| 8 | Форма створення викликає Action Creator | `src/components/TaskForm.tsx` |
| 9 | Консоль розробника: тип і дані кожної відправленої дії | `src/flux/Dispatcher.ts` |
| 10 | Очищення списку через `TASK_CLEAR` після підтвердження | `src/components/TaskBoard.tsx`, `src/flux/stores/TaskStore.ts` |
| 11 | Асинхронний `fetch`, реальний локальний HTTP API та індикатор очікування | `server/api.mjs`, `src/flux/actions.ts`, `src/components/TaskBoard.tsx` |
| 12 | Помилка в TaskStore, повідомлення та повторна спроба в UI | `src/flux/stores/TaskStore.ts`, `src/components/TaskBoard.tsx` |
| 13 | Самостійні підписки вкладених компонентів без передачі стану ланцюгами props | `src/components/hooks.ts`, `src/components/TaskBoard.tsx` |
| 14 | Сортування за назвою та датою, параметр у TaskStore | `src/flux/selectors.ts`, `src/flux/stores/TaskStore.ts` |
| 15 | Форма редагування надсилає `TASK_UPDATE` | `src/components/TaskForm.tsx`, `src/flux/actions.ts` |
| 16 | Dispatcher, Action Creators, Store й компоненти в окремих модулях | `src/flux/Dispatcher.ts`, `src/flux/actions.ts`, `src/flux/stores/`, `src/components/` |
| 17 | Валідація до відправлення дії: назва завдання та ім’я користувача не можуть бути порожніми | `src/flux/actions.ts`, `src/components/TaskForm.tsx`, `src/components/UsersPanel.tsx` |
| 18 | Undo/Redo списку із збереженням історії та скиданням Redo після нової зміни | `src/flux/stores/TaskStore.ts`, `src/components/TaskBoard.tsx` |
| 19 | SettingsStore: світла/темна тема й українська/англійська мови | `src/flux/stores/SettingsStore.ts`, `src/components/SettingsPanel.tsx`, `src/i18n.ts` |
| 20 | Автоматичні тести Dispatcher, Action Creators, Store та браузерні сценарії | `tests/unit/`, `tests/browser/flux.spec.ts` |

## Перевірки та скриншоти

```bash
npm run typecheck
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

Результат перевірки: **17 модульних і 7 браузерних тестів пройшли**; TypeScript і production-збірка Vite завершилися успішно. Модульні тести перевіряють доставку дій, логування, підписку й відписку, валідацію, незалежність Store, CRUD, історію, сортування та асинхронні стани. Браузерні сценарії перевіряють реальну завантажену відповідь API й HTTP 503, відновлення після помилки, форми, CRUD, історію, фільтр, пошук, сортування, користувачів, мову, тему та адаптивність. `FLUX_BROWSER` дозволяє використати наявний Chromium.

| Що показано | Скриншот |
|---|---|
| Основний екран і статистика | [Flux_App.png](Screenshots/Flux_App.png) |
| Реальна помилка HTTP 503 | [Flux_API_Error.png](Screenshots/Flux_API_Error.png) |
| Редагування створеного запису | [Flux_CRUD.png](Screenshots/Flux_CRUD.png) |
| Фільтр і сортування | [Flux_Filter.png](Screenshots/Flux_Filter.png) |
| Список після Undo; Redo доступний | [Flux_UndoRedo.png](Screenshots/Flux_UndoRedo.png) |
| Англійська мова й темна тема | [Flux_Settings.png](Screenshots/Flux_Settings.png) |
| Вигляд на екрані 390 px | [Flux_Mobile.png](Screenshots/Flux_Mobile.png) |
| Вивід справжнього запуску Vitest | [Flux_Tests.png](Screenshots/Flux_Tests.png) |

Для повторного знімання запустіть браузерні тести зі змінною `FLUX_CAPTURE=1` (у PowerShell: `$env:FLUX_CAPTURE='1'`) і `npm run capture:tests`. Скриншот тестів показує фактичний вивід `npm test` у Chromium; локальний шлях замінено назвою проєкту.

**Межі навчального застосунку:** дані та зміни зберігаються в пам’яті Store тільки до перезавантаження сторінки. API є джерелом демонстраційних даних, а не сервером запису. Немає авторизації, БД чи синхронізації між клієнтами. UI перекладається; текст самих завдань і назви користувачів залишаються такими, як їх було введено. Фінальний Git-тег: `flux`.
