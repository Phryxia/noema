import type { ReactElement } from 'react'
import classnames from 'classnames/bind'
import type { UniversalEntity } from '../../uim/types'
import { EntityLink } from '../EntityLink'
import styles from './EntityStructure.module.css'

const cx = classnames.bind(styles)

interface EntityStructureProps {
  entity: UniversalEntity
}

interface StructureField {
  label: string
  ids: string[]
}

export function EntityStructure({ entity }: EntityStructureProps): ReactElement {
  return (
    <dl className={cx('root')}>
      <dt>id</dt>
      <dd className={cx('identity')}>
        <span>{entity.id}</span>
        <span className={cx('label')}>type</span>
        <span>{entity.type}</span>
      </dd>
      {listFields(entity).map(({ label, ids }) => (
        <div key={label} className={cx('field')}>
          <dt>{label}</dt>
          <dd className={cx('links')}>
            {ids.map((id) => (
              <EntityLink key={id} id={id} />
            ))}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function listFields(entity: UniversalEntity): StructureField[] {
  if (entity.type === 'edge') {
    return [
      { label: 'from', ids: [entity.from] },
      { label: 'to', ids: [entity.to] },
    ]
  }
  return [
    { label: 'inlets', ids: entity.inlets },
    { label: 'outlets', ids: entity.outlets },
  ]
}
