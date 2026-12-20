import { useState } from 'react'
import type { EntityLinks } from '../../uim/entityTx'
import type { UniversalEntity } from '../../uim/types'
import {
  checkIsSameLinks,
  createLinkFields,
  removeLink,
  setLink,
  toEntityLinks,
} from '../linkDraft'
import type { LinkField, LinkTarget } from '../types'

interface LinkFields {
  fields: LinkField[]
  links: EntityLinks
  isLinkChanged: boolean
  pickingLink: LinkTarget | null
  startPickingLink: (target: LinkTarget) => void
  stopPickingLink: () => void
  pickLink: (id: string) => void
  removeLinkAt: (target: LinkTarget) => void
}

export function useLinkFields(entity: UniversalEntity): LinkFields {
  const initialFields = createLinkFields(entity)
  const [fields, setFields] = useState(initialFields)
  const [pickingLink, setPickingLink] = useState<LinkTarget | null>(null)

  function pickLink(id: string): void {
    if (pickingLink) {
      setFields(setLink(fields, pickingLink, id))
    }
    setPickingLink(null)
  }

  return {
    fields,
    links: toEntityLinks(fields),
    isLinkChanged: !checkIsSameLinks(fields, initialFields),
    pickingLink,
    startPickingLink: setPickingLink,
    stopPickingLink: () => setPickingLink(null),
    pickLink,
    removeLinkAt: (target) => setFields(removeLink(fields, target)),
  }
}
