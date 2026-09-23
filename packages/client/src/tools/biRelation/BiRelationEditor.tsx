import type { FormEvent, ReactElement } from 'react'
import { useRef } from 'react'
import { BiRelationWordField } from './BiRelationWordField'
import { useBiRelationEditor } from './useBiRelationEditor'
import { keepFieldFocus } from '../keepFieldFocus'
import type { BiRelationEntry } from '../../biRelation/types'
import { FieldEdge, FieldRow } from '../../relation/FieldRow/FieldRow'
import classnames from 'classnames/bind'
import styles from './BiRelationEditor.module.css'

const cx = classnames.bind(styles)

interface BiRelationEditorProps {
  initial?: BiRelationEntry
}

export function BiRelationEditor({ initial }: BiRelationEditorProps): ReactElement {
  const editor = useBiRelationEditor(initial)
  const inverseInputRef = useRef<HTMLInputElement>(null)

  function handleSubmit(event: FormEvent): void {
    event.preventDefault()
    editor.save()
  }

  return (
    <form ref={editor.formRef} className={cx('root')} onSubmit={handleSubmit}>
      <FieldRow>
        <BiRelationWordField
          value={editor.word}
          placeholder="관계"
          onChange={editor.setWord}
          onEnter={() => inverseInputRef.current?.focus()}
        />
        <FieldEdge>⇄</FieldEdge>
        <BiRelationWordField
          value={editor.inverseWord}
          placeholder="역관계"
          inputRef={inverseInputRef}
          onChange={editor.setInverseWord}
          onEnter={() => editor.formRef.current?.requestSubmit()}
        />
        <div role="group" className={cx('actions')}>
          <button
            type="submit"
            disabled={!editor.isSubmittable}
            aria-busy={editor.isBusy}
            onMouseDown={keepFieldFocus}
          >
            {!editor.isBusy && (initial ? '수정' : '추가')}
          </button>
          {editor.remove && (
            <button
              type="button"
              className="secondary"
              disabled={editor.isBusy || editor.isDeleting}
              aria-busy={editor.isDeleting}
              onMouseDown={keepFieldFocus}
              onClick={editor.remove}
            >
              {!editor.isDeleting && '삭제'}
            </button>
          )}
        </div>
      </FieldRow>
    </form>
  )
}
