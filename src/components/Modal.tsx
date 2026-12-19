import { useEffect, useId, useRef, type ReactNode } from 'react'
import { useWords } from './hooks'

export default function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useWords()
  const ref = useRef<HTMLDialogElement>(null)
  const label = useId()
  useEffect(() => {
    const node = ref.current
    const previous = document.activeElement
    node?.showModal()
    return () => {
      node?.close()
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus()
    }
  }, [])
  return <dialog ref={ref} aria-labelledby={label} onCancel={e => { e.preventDefault(); onClose() }} className="flux-modal">
    <div className="dialog-head"><h2 id={label}>{title}</h2>
      <button type="button" className="icon-btn" aria-label={t.close} onClick={onClose}><span aria-hidden="true">×</span></button>
    </div>
    {children}
  </dialog>
}
