import type { ReactElement } from 'react'
import { useEffect, useState } from 'react'

const LATE_DELAY = 1000
const RESERVED_LINE = '\u00a0'

export function LateLoader(): ReactElement {
  const [isLate, setIsLate] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setIsLate(true), LATE_DELAY)
    return (): void => clearTimeout(timer)
  }, [])

  return <p aria-busy={isLate}>{RESERVED_LINE}</p>
}
