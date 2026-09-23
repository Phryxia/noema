import type { ReactElement } from 'react'
import classnames from 'classnames/bind'
import styles from './InverseNote.module.css'

const cx = classnames.bind(styles)

interface InverseNoteProps {
  inverseWords: string[]
}

export function InverseNote({ inverseWords }: InverseNoteProps): ReactElement | null {
  if (!inverseWords.length) {
    return null
  }
  return (
    <small className={cx('root')}>
      <i>{`(<- ${inverseWords.join(', ')})`}</i>
    </small>
  )
}
