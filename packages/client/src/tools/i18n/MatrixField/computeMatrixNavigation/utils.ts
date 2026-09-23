import type { MatrixCellCaret, MatrixCellPosition } from './types'

export function moveForward(
  position: MatrixCellPosition,
  matrix: string[][],
): MatrixCellCaret | null {
  if (position.column < matrix[position.row].length - 1) {
    return { row: position.row, column: position.column + 1, caret: 0 }
  }
  if (position.row < matrix.length - 1) {
    return { row: position.row + 1, column: 0, caret: 0 }
  }
  return null
}

export function moveBackward(
  position: MatrixCellPosition,
  matrix: string[][],
  firstRow: number,
): MatrixCellCaret | null {
  if (position.column > 0) {
    const column = position.column - 1
    return { row: position.row, column, caret: matrix[position.row][column].length }
  }
  if (position.row > firstRow) {
    const row = position.row - 1
    const column = matrix[row].length - 1
    return { row, column, caret: matrix[row][column].length }
  }
  return null
}

export function moveVertical(
  position: MatrixCellPosition,
  matrix: string[][],
  delta: number,
  caret: number,
  firstRow: number,
): MatrixCellCaret | null {
  const row = position.row + delta
  if (row < firstRow || row >= matrix.length) {
    return null
  }
  return {
    row,
    column: position.column,
    caret: Math.min(caret, matrix[row][position.column].length),
  }
}

export function moveAdjacent(
  key: string,
  position: MatrixCellPosition,
  matrix: string[][],
  firstRow: number,
): MatrixCellCaret | null {
  const delta = AdjacentDeltas[key]
  if (!delta) {
    return null
  }
  const row = position.row + delta.row
  const column = position.column + delta.column
  if (row < firstRow || row >= matrix.length || column < 0 || column >= matrix[row].length) {
    return null
  }
  return { row, column, caret: matrix[row][column].length }
}

const AdjacentDeltas: Partial<Record<string, MatrixCellPosition>> = {
  ArrowUp: { row: -1, column: 0 },
  ArrowDown: { row: 1, column: 0 },
  ArrowLeft: { row: 0, column: -1 },
  ArrowRight: { row: 0, column: 1 },
}
