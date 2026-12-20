import type { KeyboardEvent, ReactElement } from 'react'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Dialog } from '../../shared/Dialog/Dialog'
import { PagedSection } from '../../shared/PagedSection'
import { searchEntities } from '../../uim/universal.service'
import { ENTITY_SEARCH_QUERY_KEY } from '../consts'
import { EntityResultTable } from './EntityResultTable'
import classnames from 'classnames/bind'
import styles from './EntitySearchDialog.module.css'

const cx = classnames.bind(styles)

interface EntitySearchDialogProps {
  onCancel: () => void
  onSelect: (id: string) => void
}

export function EntitySearchDialog({
  onCancel,
  onSelect,
}: EntitySearchDialogProps): ReactElement {
  const [input, setInput] = useState('')
  const [keyword, setKeyword] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const { data, isFetching, error } = useQuery({
    queryKey: [ENTITY_SEARCH_QUERY_KEY, keyword],
    queryFn: () => searchEntities(keyword),
    enabled: !!keyword,
  })

  function search(): void {
    setSelectedId(null)
    setKeyword(input)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      search()
    }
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
      <fieldset role="group" className={cx('search')}>
        <input
          type="text"
          value={input}
          placeholder="검색어"
          aria-label="검색어"
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button type="button" disabled={!input} onClick={search}>
          찾기
        </button>
      </fieldset>
      {keyword && (
        <PagedSection
          state={{ entries: data ?? [], isPending: isFetching, error }}
          isLoaderVisible
          emptyMessage="일치하는 엔티티가 없습니다."
          resetKey={keyword}
          renderTable={(pageEntries) => (
            <EntityResultTable
              entries={pageEntries}
              keyword={keyword}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          )}
        />
      )}
    </Dialog>
  )
}
