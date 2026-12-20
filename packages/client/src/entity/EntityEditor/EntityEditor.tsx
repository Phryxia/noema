import type { FormEvent, ReactElement } from 'react'
import { useState } from 'react'
import classnames from 'classnames/bind'
import type { UniversalEntity } from '../../uim/types'
import { EntitySearchDialog } from '../EntitySearchDialog/EntitySearchDialog'
import {
  checkIsSameProps,
  createEmptyDraft,
  createPropDrafts,
  findInvalidRowIds,
  parsePropDrafts,
} from '../propDraft'
import { PropRow } from '../PropRow/PropRow'
import type { PropDraft } from '../types'
import { useEntityMutations } from './useEntityMutations'
import styles from './EntityEditor.module.css'

const cx = classnames.bind(styles)

interface EntityEditorProps {
  entity: UniversalEntity
  onDeleted: () => void
}

export function EntityEditor({ entity, onDeleted }: EntityEditorProps): ReactElement {
  const [drafts, setDrafts] = useState(() => createPropDrafts(entity.props))
  const [nextRowId, setNextRowId] = useState(drafts.length)
  const [pickingRowId, setPickingRowId] = useState<number | null>(null)
  const { save, remove, isBusy } = useEntityMutations(entity.id, onDeleted)
  const invalidRowIds = findInvalidRowIds(drafts)
  const props = parsePropDrafts(drafts)
  const canSave = !isBusy && props !== null && !checkIsSameProps(props, entity.props)

  function changeDraft(changed: PropDraft): void {
    setDrafts(drafts.map((draft) => (draft.rowId === changed.rowId ? changed : draft)))
  }

  function addDraft(): void {
    setDrafts([...drafts, createEmptyDraft(nextRowId)])
    setNextRowId(nextRowId + 1)
  }

  function pickReference(id: string): void {
    const picking = drafts.find((draft) => draft.rowId === pickingRowId)
    if (picking) {
      changeDraft({ ...picking, text: id })
    }
    setPickingRowId(null)
  }

  function handleSubmit(event: FormEvent): void {
    event.preventDefault()
    if (canSave && props) {
      save(props)
    }
  }

  function handleDelete(): void {
    if (window.confirm(`엔티티 ${entity.id}를 삭제할까요?`)) {
      remove()
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit}>
        <ul className={cx('props')}>
          <li className={cx('head')}>
            <span>키</span>
            <span>타입</span>
            <span>값</span>
          </li>
          {drafts.map((draft) => (
            <PropRow
              key={draft.rowId}
              draft={draft}
              isInvalid={invalidRowIds.has(draft.rowId)}
              onChange={changeDraft}
              onRemove={() => setDrafts(drafts.filter(({ rowId }) => rowId !== draft.rowId))}
              onPickReference={() => setPickingRowId(draft.rowId)}
            />
          ))}
          <li className={cx('add')}>
            <button type="button" className="secondary outline" onClick={addDraft}>
              속성 추가
            </button>
          </li>
        </ul>
        <div className={cx('actions')}>
          <div role="group" className={cx('commit')}>
            <button type="submit" disabled={!canSave}>
              수정하기
            </button>
            <button
              type="button"
              className="secondary"
              disabled={isBusy}
              onClick={handleDelete}
            >
              삭제
            </button>
          </div>
        </div>
      </form>
      {pickingRowId !== null && (
        <EntitySearchDialog onCancel={() => setPickingRowId(null)} onSelect={pickReference} />
      )}
    </>
  )
}
