import type { ReactElement } from 'react'
import classnames from 'classnames/bind'
import styles from './WriterActions.module.css'

const cx = classnames.bind(styles)

interface WriterActionsProps {
  isEditing: boolean
  canSave: boolean
  isSaving: boolean
  isDeleting: boolean
  onDelete: () => void
}

export function WriterActions({
  isEditing,
  canSave,
  isSaving,
  isDeleting,
  onDelete,
}: WriterActionsProps): ReactElement {
  return (
    <div className={cx('actions')}>
      <button type="submit" className={cx('action')} disabled={!canSave} aria-busy={isSaving}>
        {isEditing ? '수정' : '저장'}
      </button>
      {isEditing && (
        <button
          type="button"
          className={cx('action', 'secondary')}
          disabled={isDeleting}
          aria-busy={isDeleting}
          onClick={onDelete}
        >
          삭제
        </button>
      )}
    </div>
  )
}
