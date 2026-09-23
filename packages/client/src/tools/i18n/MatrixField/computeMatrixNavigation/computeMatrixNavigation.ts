import type {
  MatrixCellCaret,
  MatrixCellPosition,
  MatrixCellSelection,
  MatrixKeyInput,
  MatrixNavigation,
  MatrixNavigationContext,
} from './types'
import { moveAdjacent, moveBackward, moveForward, moveVertical } from './utils'

export function computeMatrixNavigation(
  input: MatrixKeyInput,
  position: MatrixCellPosition,
  selection: MatrixCellSelection,
  context: MatrixNavigationContext,
): MatrixNavigation | null {
  if (input.shiftKey || input.altKey || input.metaKey) {
    return null
  }
  if (input.ctrlKey) {
    return anchorAtTarget(moveAdjacent(input.key, position, context.matrix, context.firstRow))
  }
  if (input.key === 'Tab') {
    return moveTab(position, context)
  }
  if (input.key === 'Enter') {
    return moveToReturnColumn(position, context)
  }
  if (selection.selectionStart !== selection.selectionEnd) {
    return null
  }
  return moveByArrow(input.key, position, selection.selectionStart ?? 0, context)
}

function moveTab(
  position: MatrixCellPosition,
  context: MatrixNavigationContext,
): MatrixNavigation | null {
  const isLastColumn = position.column === context.matrix[position.row].length - 1
  if (!isLastColumn || !context.isColumnResizable) {
    return keepReturnColumn(moveForward(position, context.matrix), context)
  }
  return {
    target: { row: position.row, column: position.column + 1, caret: 0 },
    growth: 'column',
    returnColumn: context.returnColumn,
  }
}

function moveToReturnColumn(
  position: MatrixCellPosition,
  context: MatrixNavigationContext,
): MatrixNavigation {
  const { matrix } = context
  const row = position.row + 1
  const column = resolveReturnColumn(context.returnColumn, matrix[0].length)
  if (row >= matrix.length) {
    return { target: { row, column, caret: 0 }, growth: 'row', returnColumn: column }
  }
  return {
    target: { row, column, caret: matrix[row][column].length },
    growth: null,
    returnColumn: column,
  }
}

function resolveReturnColumn(returnColumn: number | null, columnCount: number): number {
  if (returnColumn === null || returnColumn >= columnCount) {
    return 0
  }
  return returnColumn
}

function moveByArrow(
  key: string,
  position: MatrixCellPosition,
  caret: number,
  context: MatrixNavigationContext,
): MatrixNavigation | null {
  const { matrix, firstRow } = context
  switch (key) {
    case 'ArrowRight':
      if (caret !== matrix[position.row][position.column].length) {
        return null
      }
      return keepReturnColumn(moveForward(position, matrix), context)
    case 'ArrowLeft':
      if (caret) {
        return null
      }
      return anchorAtTarget(moveBackward(position, matrix, firstRow))
    case 'ArrowUp':
      return keepReturnColumn(moveVertical(position, matrix, -1, caret, firstRow), context)
    case 'ArrowDown':
      return keepReturnColumn(moveVertical(position, matrix, 1, caret, firstRow), context)
    default:
      return null
  }
}

function keepReturnColumn(
  target: MatrixCellCaret | null,
  context: MatrixNavigationContext,
): MatrixNavigation | null {
  if (!target) {
    return null
  }
  return { target, growth: null, returnColumn: context.returnColumn }
}

function anchorAtTarget(target: MatrixCellCaret | null): MatrixNavigation | null {
  if (!target) {
    return null
  }
  return { target, growth: null, returnColumn: target.column }
}
