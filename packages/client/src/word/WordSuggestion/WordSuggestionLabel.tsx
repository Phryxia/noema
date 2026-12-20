import type { ReactElement, ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { InverseNote } from '../../biRelation/InverseNote/InverseNote'
import classnames from 'classnames/bind'
import styles from './WordSuggestion.module.css'

const cx = classnames.bind(styles)

interface WordSuggestionLabelProps {
  wordId: string
  word: string
  inverseWords?: string[]
  onSelect?: (word: string) => void
}

export function WordSuggestionLabel({
  wordId,
  word,
  inverseWords,
  onSelect,
}: WordSuggestionLabelProps): ReactElement {
  const label = createLabel(word, inverseWords)
  if (onSelect) {
    return (
      <button type="button" className={cx('selectButton')} onClick={() => onSelect(word)}>
        {label}
      </button>
    )
  }

  return (
    <Link to="/word/$word" params={{ word: wordId }}>
      {label}
    </Link>
  )
}

function createLabel(word: string, inverseWords: string[] | undefined): ReactNode {
  if (!inverseWords?.length) {
    return word
  }
  return (
    <>
      <i>{word}</i>
      <InverseNote inverseWords={inverseWords} />
    </>
  )
}
