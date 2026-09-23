import type { KeyboardEvent, RefObject } from 'react'
import { useRef } from 'react'
import { flushSync } from 'react-dom'
import { computeMatrixNavigation } from './computeMatrixNavigation/computeMatrixNavigation'
import type {
  MatrixCellCaret,
  MatrixCellPosition,
  MatrixGrowth,
} from './computeMatrixNavigation/types'
import { addColumn, addRow } from './resizeMatrix'

interface MatrixNavigationOptions {
  value: string[][]
  firstEditableRow: number
  isColumnResizable: boolean
  onChange: (value: string[][]) => void
}

interface MatrixNavigation {
  rootRef: RefObject<HTMLDivElement | null>
  handleKeyDown: (event: KeyboardEvent<HTMLInputElement>, position: MatrixCellPosition) => void
  anchorReturnColumn: (position: MatrixCellPosition) => void
}

export function useMatrixNavigation({
  value,
  firstEditableRow,
  isColumnResizable,
  onChange,
}: MatrixNavigationOptions): MatrixNavigation {
  const rootRef = useRef<HTMLDivElement>(null)
  const returnColumnRef = useRef<number | null>(null)

  function handleKeyDown(
    event: KeyboardEvent<HTMLInputElement>,
    position: MatrixCellPosition,
  ): void {
    if (event.nativeEvent.isComposing) {
      return
    }
    if (event.key === 'Enter' && event.ctrlKey) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
      return
    }
    const navigation = computeMatrixNavigation(event, position, event.currentTarget, {
      matrix: value,
      firstRow: firstEditableRow,
      isColumnResizable,
      returnColumn: returnColumnRef.current,
    })
    if (!navigation) {
      if (event.key === 'Enter') {
        event.preventDefault()
      }
      return
    }
    event.preventDefault()
    returnColumnRef.current = navigation.returnColumn
    const matrix = growMatrix(value, navigation.growth)
    if (matrix !== value) {
      flushSync(() => onChange(matrix))
    }
    focusCell(navigation.target, matrix[0].length)
  }

  function anchorReturnColumn(position: MatrixCellPosition): void {
    returnColumnRef.current = position.column
  }

  function focusCell(target: MatrixCellCaret, columnCount: number): void {
    const inputs = rootRef.current?.querySelectorAll('input')
    const input = inputs?.[(target.row - firstEditableRow) * columnCount + target.column]
    if (!input) {
      return
    }
    input.focus()
    input.setSelectionRange(target.caret, target.caret)
  }

  return { rootRef, handleKeyDown, anchorReturnColumn }
}

function growMatrix(matrix: string[][], growth: MatrixGrowth | null): string[][] {
  if (growth === 'row') {
    return addRow(matrix)
  }
  if (growth === 'column') {
    return addColumn(matrix)
  }
  return matrix
}
