import type { ReactElement } from 'react'
import classnames from 'classnames/bind'
import { HighlightedText } from '../../shared/HighlightedText'
import type { UniversalEntity } from '../../uim/types'
import styles from './EntityResultTable.module.css'

const cx = classnames.bind(styles)

interface EntityResultTableProps {
  entries: UniversalEntity[]
  keyword: string
  selectedId: string | null
  onSelect: (id: string) => void
}

export function EntityResultTable({
  entries,
  keyword,
  selectedId,
  onSelect,
}: EntityResultTableProps): ReactElement {
  return (
    <table className={cx('root')}>
      <thead>
        <tr>
          <th className={cx('narrow')}>선택</th>
          <th className={cx('narrow')}>id</th>
          <th className={cx('narrow')}>종류</th>
          <th className={cx('value')}>값</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entity) => (
          <tr key={entity.id} onClick={() => onSelect(entity.id)}>
            <td className={cx('narrow')}>
              <input
                type="radio"
                name="entity-search-result"
                aria-label={entity.id}
                checked={entity.id === selectedId}
                onChange={() => onSelect(entity.id)}
              />
            </td>
            <td className={cx('narrow')}>{entity.id}</td>
            <td className={cx('narrow')}>{entity.type}</td>
            <td className={cx('value')}>
              <HighlightedText text={summarize(entity, keyword)} keyword={keyword} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function summarize(entity: UniversalEntity, keyword: string): string {
  const matched = Object.entries(entity.props).find(
    ([, value]) => typeof value === 'string' && value.includes(keyword),
  )
  return matched ? `${matched[0]}: ${matched[1]}` : JSON.stringify(entity.props)
}
