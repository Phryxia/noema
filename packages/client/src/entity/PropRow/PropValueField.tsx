import type { ReactElement } from 'react'
import classnames from 'classnames/bind'
import { EntityLink } from '../EntityLink'
import type { PropDraft } from '../types'
import styles from './PropRow.module.css'

const cx = classnames.bind(styles)
const MAX_TEXT_ROWS = 8

interface PropValueFieldProps {
  draft: PropDraft
  isInvalid: boolean
  onChange: (text: string) => void
  onPickReference: () => void
}

export function PropValueField({
  draft,
  isInvalid,
  onChange,
  onPickReference,
}: PropValueFieldProps): ReactElement {
  const { type, text } = draft
  if (type === 'null') {
    return <input type="text" value="null" disabled aria-label="값" />
  }
  if (type === 'boolean') {
    return (
      <select value={text} aria-label="값" onChange={(event) => onChange(event.target.value)}>
        <option value="true">true</option>
        <option value="false">false</option>
      </select>
    )
  }
  if (type === 'reference') {
    return (
      <span className={cx('reference')} aria-invalid={isInvalid || undefined}>
        {text && <EntityLink id={text} />}
        <button
          type="button"
          className={cx('pick')}
          aria-label="엔티티 검색"
          onClick={onPickReference}
        >
          ✏️
        </button>
      </span>
    )
  }
  if (type === 'number') {
    return (
      <input
        type="text"
        inputMode="decimal"
        value={text}
        aria-label="값"
        aria-invalid={isInvalid || undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    )
  }
  return (
    <textarea
      rows={Math.min(MAX_TEXT_ROWS, text.split('\n').length)}
      value={text}
      aria-label="값"
      onChange={(event) => onChange(event.target.value)}
    />
  )
}
