import type { RefObject } from 'react'
import { useLayoutEffect } from 'react'
import { focusFirstElement } from '../../utils/focusFirstElement'

export function useDialogFocus(rootRef: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const root = rootRef.current
    const previous = document.activeElement
    focusFirstElement(root)

    return (): void => {
      if (!root?.contains(document.activeElement)) {
        return
      }
      if (!(previous instanceof HTMLElement) || !previous.isConnected) {
        return
      }
      previous.focus()
    }
  }, [rootRef])
}
