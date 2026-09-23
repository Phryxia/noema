import { describe, expect, it } from 'vitest'
import { computeMatrixNavigation } from './computeMatrixNavigation'
import { createContext, createInput, createSelection } from './matrixNavigationFixture'

const FixedHeaderContext = createContext({ firstRow: 1, isColumnResizable: false })

describe('computeMatrixNavigation 고정 헤더', () => {
  it('첫 편집 행에서 ArrowUp은 헤더 행으로 가지 않는다', () => {
    expect(
      computeMatrixNavigation(
        createInput('ArrowUp'),
        { row: 1, column: 0 },
        createSelection(0),
        FixedHeaderContext,
      ),
    ).toBeNull()
  })

  it('첫 편집 행 첫 열의 시작 커서에서 ArrowLeft는 이동하지 않는다', () => {
    expect(
      computeMatrixNavigation(
        createInput('ArrowLeft'),
        { row: 1, column: 0 },
        createSelection(0),
        FixedHeaderContext,
      ),
    ).toBeNull()
  })

  it('첫 편집 행에서 Ctrl+ArrowUp은 헤더 행으로 가지 않는다', () => {
    expect(
      computeMatrixNavigation(
        createInput('ArrowUp', { ctrlKey: true }),
        { row: 1, column: 0 },
        createSelection(0),
        FixedHeaderContext,
      ),
    ).toBeNull()
  })

  it('편집 행 사이의 이동은 그대로다', () => {
    expect(
      computeMatrixNavigation(
        createInput('ArrowDown'),
        { row: 1, column: 0 },
        createSelection(1),
        FixedHeaderContext,
      )?.target,
    ).toEqual({ row: 2, column: 0, caret: 1 })
  })

  it('마지막 열의 Tab은 열을 늘리지 않고 다음 행 첫 열로 간다', () => {
    expect(
      computeMatrixNavigation(
        createInput('Tab'),
        { row: 1, column: 1 },
        createSelection(0),
        FixedHeaderContext,
      ),
    ).toEqual({ target: { row: 2, column: 0, caret: 0 }, growth: null, returnColumn: null })
  })

  it('마지막 칸의 Tab은 이동하지 않는다', () => {
    expect(
      computeMatrixNavigation(
        createInput('Tab'),
        { row: 2, column: 1 },
        createSelection(0),
        FixedHeaderContext,
      ),
    ).toBeNull()
  })
})
