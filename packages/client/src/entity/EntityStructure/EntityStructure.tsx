import type { ReactElement } from 'react'
import classnames from 'classnames/bind'
import type { UniversalEntity } from '../../uim/types'
import { EntityLink } from '../EntityLink'
import type { LinkField, LinkTarget } from '../types'
import styles from './EntityStructure.module.css'

const cx = classnames.bind(styles)

interface EntityStructureProps {
  entity: UniversalEntity
  fields: LinkField[]
  onPick: (target: LinkTarget) => void
  onRemove: (target: LinkTarget) => void
}

export function EntityStructure({
  entity,
  fields,
  onPick,
  onRemove,
}: EntityStructureProps): ReactElement {
  return (
    <dl className={cx('root')}>
      <dt>id</dt>
      <dd className={cx('identity')}>
        <span>{entity.id}</span>
        <span className={cx('label')}>type</span>
        <span>{entity.type}</span>
      </dd>
      {fields.map(({ label, ids, isList }) => (
        <div key={label} className={cx('field')}>
          <dt>{label}</dt>
          <dd className={cx('links')}>
            {ids.map((id, index) => (
              <span key={`${index}-${id}`} className={cx('link')}>
                <EntityLink id={id} />
                <button
                  type="button"
                  className={cx('tool')}
                  aria-label={`${label} 바꾸기`}
                  onClick={() => onPick({ label, index })}
                >
                  ✏️
                </button>
                {isList && (
                  <button
                    type="button"
                    className={cx('tool')}
                    aria-label={`${label} 빼기`}
                    onClick={() => onRemove({ label, index })}
                  >
                    ✕
                  </button>
                )}
              </span>
            ))}
            {isList && (
              <button
                type="button"
                className={cx('tool')}
                aria-label={`${label} 추가`}
                onClick={() => onPick({ label, index: null })}
              >
                ＋
              </button>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
