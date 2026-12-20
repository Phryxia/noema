export type PropType = 'string' | 'number' | 'boolean' | 'null' | 'reference'

export interface PropDraft {
  rowId: number
  key: string
  type: PropType
  text: string
}

export type LinkLabel = 'from' | 'to' | 'inlets' | 'outlets'

export interface LinkField {
  label: LinkLabel
  ids: string[]
  isList: boolean
}

export interface LinkTarget {
  label: LinkLabel
  index: number | null
}
