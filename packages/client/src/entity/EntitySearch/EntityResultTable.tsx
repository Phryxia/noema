import type { ReactElement } from 'react'
import classnames from 'classnames/bind'
import { HighlightedText } from '../../shared/HighlightedText'
import type { UniversalEntity } from '../../uim/types'
import { EntityLink } from '../EntityLink'
import styles from './EntityResultTable.module.css'

const cx = classnames.bind(styles)

interface EntitySelection {
  selectedId: string | null
  onSelect: (id: string) => void
}

interface EntityResultTableProps {
  entries: UniversalEntity[]
  keyword: string
  selection?: EntitySelection
}

export function EntityResultTable({
  entries,
  keyword,
  selection,
}: EntityResultTableProps): ReactElement {
  return (
    <table className={cx('root', { selectable: !!selection })}>
      <thead>
        <tr>
          {selection && <th className={cx('narrow')}>선택</th>}
          <th className={cx('narrow')}>id</th>
          <th className={cx('narrow')}>종류</th>
          <th className={cx('value')}>값</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entity) => (
          <tr
            key={entity.id}
            onClick={selection && ((): void => selection.onSelect(entity.id))}
          >
            {selection && (
              <td className={cx('narrow')}>
                <input
                  type="radio"
                  name="entity-search-result"
                  aria-label={entity.id}
                  checked={entity.id === selection.selectedId}
                  onChange={() => selection.onSelect(entity.id)}
                />
              </td>
            )}
            <td className={cx('narrow')}>
              {selection ? entity.id : <EntityLink id={entity.id} />}
            </td>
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
