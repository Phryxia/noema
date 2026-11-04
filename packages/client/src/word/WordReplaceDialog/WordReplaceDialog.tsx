import type { ReactElement } from 'react'
import { useState } from 'react'
import { WordField } from '../WordField/WordField'
import { WordSuggestion } from '../WordSuggestion/WordSuggestion'
import { useSuggestionFocus } from '../useSuggestionFocus'
import { Dialog } from '../../shared/Dialog/Dialog'

interface WordReplaceDialogProps {
  word: string
  onCancel: () => void
  onReplace: (replacementValue: string) => void
}

export function WordReplaceDialog({
  word,
  onCancel,
  onReplace,
}: WordReplaceDialogProps): ReactElement {
  const [value, setValue] = useState('')
  const {
    rootRef,
    suggestionRef,
    isFocused,
    handleFocus,
    handleBlur,
    focusSuggestion,
    focusField,
  } = useSuggestionFocus()
  const canReplace = !!value && value !== word

  return (
    <Dialog
      title="참조된 단어 삭제"
      cancelLabel="취소"
      confirmLabel="교체 후 삭제"
      isConfirmDisabled={!canReplace}
      onCancel={onCancel}
      onConfirm={() => onReplace(value)}
    >
      <p>
        '{word}'를 참조하는 관계가 있습니다. 참조를 대체할 단어를 입력하거나 삭제를 취소하세요.
      </p>
      <div ref={rootRef} onFocus={handleFocus} onBlur={handleBlur}>
        <WordField
          value={value}
          isEditable
          placeholder="대체할 단어"
          onChange={setValue}
          onArrowDown={focusSuggestion}
        />
        <WordSuggestion
          ref={suggestionRef}
          keyword={value}
          n={8}
          isVisible={isFocused}
          isDeletable={false}
          onSelect={setValue}
          onExitUp={focusField}
        />
      </div>
    </Dialog>
  )
}
