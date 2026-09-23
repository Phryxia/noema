export interface MatrixKeyInput {
  key: string
  shiftKey: boolean
  ctrlKey: boolean
  altKey: boolean
  metaKey: boolean
}

export interface MatrixCellPosition {
  row: number
  column: number
}

export interface MatrixCellSelection {
  selectionStart: number | null
  selectionEnd: number | null
}

export interface MatrixCellCaret extends MatrixCellPosition {
  caret: number
}

export interface MatrixNavigationContext {
  matrix: string[][]
  firstRow: number
  isColumnResizable: boolean
  returnColumn: number | null
}

export type MatrixGrowth = 'row' | 'column'

export interface MatrixNavigation {
  target: MatrixCellCaret
  growth: MatrixGrowth | null
  returnColumn: number | null
}
