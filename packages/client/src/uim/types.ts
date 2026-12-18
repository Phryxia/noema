export interface Entity {
  id: string
}

export type UIMKeyType = string | number

export interface UIMReference {
  id: string
}

export type UIMValueType = string | number | boolean | null | UIMReference

export type UIMProps = Record<UIMKeyType, UIMValueType>

export interface PropertyOwner {
  props: UIMProps
}

export interface UniversalNode extends Entity, PropertyOwner {
  type: 'node'
  inlets: string[]
  outlets: string[]
}

export interface UniversalEdge extends Entity, PropertyOwner {
  type: 'edge'
  from: string
  to: string
}

export type UniversalEntity = UniversalNode | UniversalEdge

export interface NewUniversalEdge extends PropertyOwner {
  from: string
  to: string
}
