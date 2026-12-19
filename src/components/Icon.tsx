import type { ReactNode } from 'react'

const icons: Record<string, ReactNode> = {
  logo: <><rect x="3" y="3" width="18" height="18" rx="5"/><path d="m8 12 2.5 2.5L16.5 9"/></>,
  tasks: <><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h5"/></>,
  users: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 5a3 3 0 0 1 0 6m1 3a4 4 0 0 1 4 4v2"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/><circle cx="12" cy="12" r="7"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  undo: <><path d="m9 14-5-5 5-5"/><path d="M4 9h10a5 5 0 0 1 0 10h-2"/></>,
  redo: <><path d="m15 14 5-5-5-5"/><path d="M20 9H10a5 5 0 0 0 0 10h2"/></>,
  reload: <path d="M20 7v5h-5M4.6 14a8 8 0 0 0 14.2 3m.6-7A8 8 0 0 0 5 7m-1 0v5h5"/>,
  search: <><circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/></>,
  edit: <><path d="m15 5 4 4M5 19l4-.8L20 7l-4-4L5.8 15z"/><path d="M13 20h7"/></>,
  trash: <><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  clock: <><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></>,
  point: <><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/></>,
  arrow: <path d="M5 12h14m-5-5 5 5-5 5"/>,
}

export default function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>
}
