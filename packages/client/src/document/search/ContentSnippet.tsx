import type { ReactElement } from 'react'
import classnames from 'classnames/bind'
import { HighlightedText } from '../../shared/HighlightedText'
import styles from './ContentSnippet.module.css'

const cx = classnames.bind(styles)

interface ContentSnippetProps {
  snippet: string
  keyword?: string
}

export function ContentSnippet({ snippet, keyword }: ContentSnippetProps): ReactElement {
  return (
    <small className={cx('root')}>
      <HighlightedText text={snippet} keyword={keyword} />
    </small>
  )
}
