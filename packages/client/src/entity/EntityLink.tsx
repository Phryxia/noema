import type { ReactElement } from 'react'
import { Link } from '@tanstack/react-router'

interface EntityLinkProps {
  id: string
}

export function EntityLink({ id }: EntityLinkProps): ReactElement {
  return (
    <Link to="/entity/$id" params={{ id }}>
      {id}
    </Link>
  )
}
