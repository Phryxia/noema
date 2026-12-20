export type PropType = 'string' | 'number' | 'boolean' | 'null' | 'reference'

export interface PropDraft {
  rowId: number
  key: string
  type: PropType
  text: string
}
