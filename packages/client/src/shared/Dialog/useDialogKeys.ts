import type { RefObject } from 'react'
import { useEffect, useRef } from 'react'

interface DialogKeysParams {
  footerRef: RefObject<HTMLElement | null>
  isConfirmDisabled?: boolean
  onConfirm: () => void
  onCancel?: () => void
}

export function useDialogKeys({
  footerRef,
  isConfirmDisabled,
  onConfirm,
  onCancel,
}: DialogKeysParams): void {
  const pressedKeyRef = useRef<string | null>(null)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (!checkIsDialogKey(event.key) || event.isComposing) {
        return
      }
      if (event.key === 'Enter' && checkIsForeignButton(event.target, footerRef.current)) {
        return
      }
      event.preventDefault()
      if (event.repeat) {
        return
      }
      pressedKeyRef.current = event.key
    }

    function handleKeyUp(event: KeyboardEvent): void {
      if (pressedKeyRef.current !== event.key) {
        return
      }
      pressedKeyRef.current = null
      if (event.key === 'Escape' && onCancel) {
        onCancel()
        return
      }
      const focusedButton = getFocusedFooterButton(footerRef.current)
      if (event.key === 'Enter' && focusedButton) {
        focusedButton.click()
        return
      }
      if (isConfirmDisabled) {
        return
      }
      onConfirm()
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('keyup', handleKeyUp)
    return (): void => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('keyup', handleKeyUp)
    }
  })
}

function checkIsDialogKey(key: string): boolean {
  return key === 'Enter' || key === 'Escape'
}

function checkIsForeignButton(target: EventTarget | null, footer: HTMLElement | null): boolean {
  return target instanceof HTMLButtonElement && !footer?.contains(target)
}

function getFocusedFooterButton(footer: HTMLElement | null): HTMLButtonElement | null {
  const active = document.activeElement
  if (!(active instanceof HTMLButtonElement) || !footer?.contains(active)) {
    return null
  }
  return active
}
