import type { ReactElement } from 'react'
import type { I18nMappingResult } from './submitI18nMapping'
import { Dialog } from '../../shared/Dialog/Dialog'

interface MappingResultDialogProps {
  title: string
  result: I18nMappingResult
  onClose: () => void
}

export function MappingResultDialog({
  title,
  result,
  onClose,
}: MappingResultDialogProps): ReactElement {
  return (
    <Dialog title={title} confirmLabel="닫기" onConfirm={onClose}>
      <p>
        {result.newWords.length ? `새 단어: ${result.newWords.join(', ')}` : '새 단어 없음'}
      </p>
      <p>관계 {result.relationCount}개를 추가했습니다.</p>
    </Dialog>
  )
}
