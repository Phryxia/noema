import type { ReactElement, ReactNode } from 'react'
import { useRef } from 'react'
import { useDialogFocus } from './useDialogFocus'
import { useDialogKeys } from './useDialogKeys'

interface DialogProps {
  title: string
  children: ReactNode
  confirmLabel: string
  isConfirmDisabled?: boolean
  cancelLabel?: string
  onConfirm: () => void
  onCancel?: () => void
}

export function Dialog({
  title,
  children,
  confirmLabel,
  isConfirmDisabled,
  cancelLabel,
  onConfirm,
  onCancel,
}: DialogProps): ReactElement {
  const rootRef = useRef<HTMLElement>(null)
  const footerRef = useRef<HTMLElement>(null)
  useDialogFocus(rootRef)
  useDialogKeys({ footerRef, isConfirmDisabled, onConfirm, onCancel })

  return (
    <dialog open>
      <article ref={rootRef}>
        <h3>{title}</h3>
        {children}
        <footer ref={footerRef}>
          {cancelLabel && onCancel && (
            <button type="button" className="secondary" onClick={onCancel}>
              {cancelLabel}
            </button>
          )}
          <button type="button" disabled={isConfirmDisabled} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </footer>
      </article>
    </dialog>
  )
}
