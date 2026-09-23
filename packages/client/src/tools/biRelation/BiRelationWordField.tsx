import type { ReactElement, Ref } from 'react'
import { useState } from 'react'
import { WordField } from '../../word/WordField/WordField'
import { WordSuggestion } from '../../word/WordSuggestion/WordSuggestion'
import { useSuggestionFocus } from '../../word/useSuggestionFocus'

interface BiRelationWordFieldProps {
  value: string
  placeholder: string
  inputRef?: Ref<HTMLInputElement>
  onChange: (value: string) => void
  onEnter: () => void
}

export function BiRelationWordField({
  value,
  placeholder,
  inputRef,
  onChange,
  onEnter,
}: BiRelationWordFieldProps): ReactElement {
  const [isSuggestionMuted, setIsSuggestionMuted] = useState(false)
  const {
    rootRef,
    suggestionRef,
    isFocused,
    handleFocus,
    handleBlur,
    focusSuggestion,
    focusField,
  } = useSuggestionFocus()

  function change(nextValue: string): void {
    onChange(nextValue)
    setIsSuggestionMuted(false)
  }

  function selectSuggestion(word: string): void {
    onChange(word)
    setIsSuggestionMuted(true)
    focusField()
  }

  function enter(): void {
    setIsSuggestionMuted(true)
    onEnter()
  }

  return (
    <div ref={rootRef} onFocus={handleFocus} onBlur={handleBlur}>
      <WordField
        value={value}
        isEditable
        placeholder={placeholder}
        inputRef={inputRef}
        onChange={change}
        onEnter={enter}
        onArrowDown={focusSuggestion}
      />
      <WordSuggestion
        ref={suggestionRef}
        keyword={value}
        n={16}
        isVisible={isFocused && !isSuggestionMuted}
        isDeletable={false}
        onSelect={selectSuggestion}
        onExitUp={focusField}
      />
    </div>
  )
}
