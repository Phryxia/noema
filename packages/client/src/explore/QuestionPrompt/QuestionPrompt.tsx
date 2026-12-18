import type { ReactElement } from 'react'
import { getQuestionPrompt } from '../getQuestionPrompt'
import type { QuestionDraft } from '../types'
import classnames from 'classnames/bind'
import styles from './QuestionPrompt.module.css'

const cx = classnames.bind(styles)

interface QuestionPromptProps {
  draft: QuestionDraft
}

export function QuestionPrompt({ draft }: QuestionPromptProps): ReactElement {
  return (
    <section className={cx('root')}>
      <p>{getQuestionPrompt(draft.question)}</p>
      <ul className={cx('words')}>
        {draft.lexes.map(({ nodeId, value }) => (
          <li key={nodeId}>{value}</li>
        ))}
      </ul>
    </section>
  )
}
