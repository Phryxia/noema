import type { ReactElement } from 'react'
import { PropTypes } from '../consts'
import { convertDraftType } from '../propDraft'
import type { PropDraft, PropType } from '../types'
import { PropValueField } from './PropValueField'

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
    <tr>
      <td>
        <input
          type="text"
          value={draft.key}
          aria-label="키"
          aria-invalid={isInvalid || undefined}
          onChange={(event) => onChange({ ...draft, key: event.target.value })}
        />
      </td>
      <td>
        <select
          value={draft.type}
          aria-label="타입"
          onChange={(event) =>
            onChange(convertDraftType(draft, event.target.value as PropType))
          }
        >
          {PropTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </td>
      <td>
        <PropValueField
          draft={draft}
          isInvalid={isInvalid}
          onChange={(text) => onChange({ ...draft, text })}
          onPickReference={onPickReference}
        />
      </td>
      <td>
        <button type="button" className="secondary" onClick={onRemove}>
          삭제
        </button>
      </td>
    </tr>
  )
}
