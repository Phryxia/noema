import type { ReactElement } from 'react'
import classnames from 'classnames/bind'
import { PropTypes } from '../consts'
import { convertDraftType } from '../propDraft'
import type { PropDraft, PropType } from '../types'
import { PropValueField } from './PropValueField'
import styles from './PropRow.module.css'

const cx = classnames.bind(styles)

interface PropRowProps {
  draft: PropDraft
  isInvalid: boolean
  onChange: (draft: PropDraft) => void
  onRemove: () => void
  onPickReference: () => void
}

export function PropRow({
  draft,
  isInvalid,
  onChange,
  onRemove,
  onPickReference,
}: PropRowProps): ReactElement {
  return (
    <li className={cx('root')}>
      <input
        type="text"
        className={cx('key')}
        value={draft.key}
        placeholder="키"
        aria-label="키"
        aria-invalid={isInvalid || undefined}
        onChange={(event) => onChange({ ...draft, key: event.target.value })}
      />
      <select
        className={cx('type')}
        value={draft.type}
        aria-label="타입"
        onChange={(event) => onChange(convertDraftType(draft, event.target.value as PropType))}
      >
        {PropTypes.map((type) => (
          <option key={type} value={type}>
            {type}
          </option>
        ))}
      </select>
      <div className={cx('value')}>
        <PropValueField
          draft={draft}
          isInvalid={isInvalid}
          onChange={(text) => onChange({ ...draft, text })}
          onPickReference={onPickReference}
        />
      </div>
      <button type="button" className={cx('remove', 'secondary')} onClick={onRemove}>
        삭제
      </button>
    </li>
  )
}
