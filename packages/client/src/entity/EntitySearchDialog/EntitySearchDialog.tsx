import type { ReactElement } from 'react'
import { useState } from 'react'
import { Dialog } from '../../shared/Dialog/Dialog'
import { EntityResultTable } from '../EntitySearch/EntityResultTable'
import { EntitySearch } from '../EntitySearch/EntitySearch'

interface EntitySearchDialogProps {
  onCancel: () => void
  onSelect: (id: string) => void
}

export function EntitySearchDialog({
  onCancel,
  onSelect,
}: EntitySearchDialogProps): ReactElement {
  const [keyword, setKeyword] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  function search(nextKeyword: string): void {
    setSelectedId(null)
    setKeyword(nextKeyword)
  }

  return (
    <Dialog
      title="엔티티 검색"
      cancelLabel="취소"
      confirmLabel="선택"
      isConfirmDisabled={!selectedId}
      onCancel={onCancel}
      onConfirm={() => selectedId && onSelect(selectedId)}
    >
      <EntitySearch
        keyword={keyword}
        onSearch={search}
        renderTable={(pageEntries) => (
          <EntityResultTable
            entries={pageEntries}
            keyword={keyword}
            selection={{ selectedId, onSelect: setSelectedId }}
          />
        )}
      />
    </Dialog>
  )
}
