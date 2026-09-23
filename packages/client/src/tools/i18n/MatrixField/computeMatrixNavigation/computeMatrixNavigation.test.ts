import { describe, expect, it } from 'vitest'
import { computeMatrixNavigation } from './computeMatrixNavigation'
import type { MatrixCellPosition } from './types'
import { createContext, createInput, createSelection } from './matrixNavigationFixture'

function navigate(key: string, position: MatrixCellPosition, caret: number): unknown {
  return computeMatrixNavigation(
    createInput(key),
    position,
    createSelection(caret),
    createContext(),
  )?.target
}

describe('computeMatrixNavigation', () => {
  it('끝 커서에서 ArrowRight는 다음 열의 처음으로 간다', () => {
    expect(navigate('ArrowRight', { row: 1, column: 0 }, 2)).toEqual({
      row: 1,
      column: 1,
      caret: 0,
    })
  })

  it('중간 커서에서 ArrowRight는 이동하지 않는다', () => {
    expect(navigate('ArrowRight', { row: 1, column: 0 }, 1)).toBeUndefined()
  })

  it('마지막 열의 끝 커서에서 ArrowRight는 다음 행 첫 열의 처음으로 간다', () => {
    expect(navigate('ArrowRight', { row: 1, column: 1 }, 5)).toEqual({
      row: 2,
      column: 0,
      caret: 0,
    })
  })

  it('마지막 칸의 끝 커서에서 ArrowRight는 이동하지 않는다', () => {
    expect(navigate('ArrowRight', { row: 2, column: 1 }, 0)).toBeUndefined()
  })

  it('시작 커서에서 ArrowLeft는 이전 열의 마지막으로 간다', () => {
    expect(navigate('ArrowLeft', { row: 1, column: 1 }, 0)).toEqual({
      row: 1,
      column: 0,
      caret: 2,
    })
  })

  it('첫 열의 시작 커서에서 ArrowLeft는 이전 행 마지막 열의 마지막으로 간다', () => {
    expect(navigate('ArrowLeft', { row: 1, column: 0 }, 0)).toEqual({
      row: 0,
      column: 1,
      caret: 2,
    })
  })

  it('첫 칸의 시작 커서에서 ArrowLeft는 이동하지 않는다', () => {
    expect(navigate('ArrowLeft', { row: 0, column: 0 }, 0)).toBeUndefined()
  })

  it('ArrowDown은 다음 행 같은 열의 같은 문자수로 간다', () => {
    expect(navigate('ArrowDown', { row: 0, column: 0 }, 1)).toEqual({
      row: 1,
      column: 0,
      caret: 1,
    })
  })

  it('문자수가 부족하면 대상 칸의 끝으로 간다', () => {
    expect(navigate('ArrowDown', { row: 1, column: 1 }, 4)).toEqual({
      row: 2,
      column: 1,
      caret: 0,
    })
  })

  it('첫 행에서 ArrowUp은 이동하지 않는다', () => {
    expect(navigate('ArrowUp', { row: 0, column: 1 }, 0)).toBeUndefined()
  })

  it('마지막 행에서 ArrowDown은 이동하지 않는다', () => {
    expect(navigate('ArrowDown', { row: 2, column: 0 }, 0)).toBeUndefined()
  })

  it('선택 영역이 있으면 이동하지 않는다', () => {
    expect(
      computeMatrixNavigation(
        createInput('ArrowRight'),
        { row: 1, column: 0 },
        { selectionStart: 0, selectionEnd: 2 },
        createContext(),
      ),
    ).toBeNull()
  })

  it('Tab은 커서 위치와 무관하게 다음 칸의 처음으로 간다', () => {
    expect(navigate('Tab', { row: 0, column: 0 }, 1)).toEqual({ row: 0, column: 1, caret: 0 })
  })

  it('Shift+Tab은 이동하지 않는다', () => {
    expect(
      computeMatrixNavigation(
        createInput('Tab', { shiftKey: true }),
        { row: 1, column: 1 },
        createSelection(0),
        createContext(),
      ),
    ).toBeNull()
  })
})
