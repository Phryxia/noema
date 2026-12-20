import type { ReactElement } from 'react'
import classnames from 'classnames/bind'
import styles from './EntityEditor.module.css'

const cx = classnames.bind(styles)

interface EntityHeaderProps {
  canSave: boolean
  isBusy: boolean
  onDelete: () => void
}

export function EntityHeader({ canSave, isBusy, onDelete }: EntityHeaderProps): ReactElement {
  return (
    <header className={cx('header')}>
      <h2>엔티티</h2>
      <div className={cx('actions')}>
        <button type="button" className={cx('delete')} disabled={isBusy} onClick={onDelete}>
          삭제
        </button>
        <button type="submit" disabled={!canSave}>
          수정
        </button>
      </div>
    </header>
  )
}
