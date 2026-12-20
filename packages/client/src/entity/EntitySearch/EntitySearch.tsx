import type { KeyboardEvent, ReactElement, ReactNode } from 'react'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import classnames from 'classnames/bind'
import { PagedSection } from '../../shared/PagedSection'
import type { UniversalEntity } from '../../uim/types'
import { searchEntities } from '../../uim/universal.service'
import { ENTITY_SEARCH_QUERY_KEY } from '../consts'
import styles from './EntitySearch.module.css'

const cx = classnames.bind(styles)

interface EntitySearchProps {
  keyword: string
  onSearch: (keyword: string) => void
  renderTable: (pageEntries: UniversalEntity[]) => ReactNode
}

export function EntitySearch({ keyword, onSearch, renderTable }: EntitySearchProps): ReactElement {
  const [input, setInput] = useState(keyword)
  const { data, isFetching, error } = useQuery({
    queryKey: [ENTITY_SEARCH_QUERY_KEY, keyword],
    queryFn: () => searchEntities(keyword),
    enabled: !!keyword,
    retry: false,
  })

  function search(): void {
    if (!input) {
      return
    }
    onSearch(input)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      search()
    }
  }

  return (
    <>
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
          renderTable={renderTable}
        />
      )}
    </>
  )
}
