import { describe, expect, it } from 'vitest'
import { computeMatrixNavigation } from './computeMatrixNavigation'
import type { MatrixCellPosition, MatrixKeyInput, MatrixNavigation } from './types'
import { createContext, createInput, createSelection } from './matrixNavigationFixture'

const WideMatrix = [
  ['한국어', '한글', '영어'],
  ['사과', '', 'apple'],
  ['배', 'ㅂㅐ', ''],
]

function navigate(
  input: MatrixKeyInput,
  position: MatrixCellPosition,
  returnColumn: number | null,
): MatrixNavigation | null {
  return computeMatrixNavigation(
    input,
    position,
    createSelection(0),
    createContext({ matrix: WideMatrix, returnColumn }),
  )
}

describe('computeMatrixNavigation 복귀열', () => {
  it('Tab, Tab, Enter는 복귀열의 다음 행으로 간다', () => {
    const first = navigate(createInput('Tab'), { row: 1, column: 0 }, 0)
    const second = navigate(
      createInput('Tab'),
      { row: 1, column: 1 },
      first?.returnColumn ?? null,
    )
    expect(second?.returnColumn).toBe(0)
    expect(navigate(createInput('Enter'), { row: 1, column: 2 }, 0)).toEqual({
      target: { row: 2, column: 0, caret: 1 },
      growth: null,
      returnColumn: 0,
    })
  })

  it('Enter는 도착한 칸의 끝으로 간다', () => {
    expect(navigate(createInput('Enter'), { row: 1, column: 2 }, 1)?.target).toEqual({
      row: 2,
      column: 1,
      caret: 2,
    })
  })

  it('복귀열이 없으면 0열로 간다', () => {
    expect(navigate(createInput('Enter'), { row: 0, column: 2 }, null)?.target.column).toBe(0)
  })

  it('복귀열이 열 수 이상이면 0열로 간다', () => {
    expect(navigate(createInput('Enter'), { row: 0, column: 2 }, 5)?.target.column).toBe(0)
  })

  it('마지막 행의 Enter는 행을 늘려 복귀열로 간다', () => {
    expect(navigate(createInput('Enter'), { row: 2, column: 0 }, 2)).toEqual({
      target: { row: 3, column: 2, caret: 0 },
      growth: 'row',
      returnColumn: 2,
    })
  })

  it('마지막 열의 Tab은 열을 늘려 같은 행의 새 열로 가고 복귀열을 유지한다', () => {
    expect(navigate(createInput('Tab'), { row: 2, column: 2 }, 1)).toEqual({
      target: { row: 2, column: 3, caret: 0 },
      growth: 'column',
      returnColumn: 1,
    })
  })

  it('끝 커서의 ArrowRight 이동은 복귀열을 유지한다', () => {
    expect(navigate(createInput('ArrowRight'), { row: 1, column: 1 }, 0)?.returnColumn).toBe(0)
  })

  it('ArrowUp, ArrowDown 이동은 복귀열을 유지한다', () => {
    expect(navigate(createInput('ArrowUp'), { row: 1, column: 2 }, 0)?.returnColumn).toBe(0)
    expect(navigate(createInput('ArrowDown'), { row: 1, column: 2 }, 0)?.returnColumn).toBe(0)
  })

  it('시작 커서의 ArrowLeft 이동은 복귀열을 도착 열로 다시 잡는다', () => {
    expect(navigate(createInput('ArrowLeft'), { row: 1, column: 2 }, 0)?.returnColumn).toBe(1)
  })
})

describe('computeMatrixNavigation Ctrl+화살표', () => {
  it('인접 칸의 끝으로 가고 복귀열을 도착 열로 다시 잡는다', () => {
    const ctrl = { ctrlKey: true }
    expect(navigate(createInput('ArrowRight', ctrl), { row: 2, column: 0 }, 0)).toEqual({
      target: { row: 2, column: 1, caret: 2 },
      growth: null,
      returnColumn: 1,
    })
    expect(navigate(createInput('ArrowLeft', ctrl), { row: 1, column: 2 }, 0)?.target).toEqual({
      row: 1,
      column: 1,
      caret: 0,
    })
    expect(navigate(createInput('ArrowUp', ctrl), { row: 1, column: 0 }, 0)?.target).toEqual({
      row: 0,
      column: 0,
      caret: 3,
    })
    expect(navigate(createInput('ArrowDown', ctrl), { row: 1, column: 2 }, 0)?.target).toEqual({
      row: 2,
      column: 2,
      caret: 0,
    })
  })

  it('가장자리에서는 표를 늘리지 않고 이동하지 않는다', () => {
    const ctrl = { ctrlKey: true }
    expect(navigate(createInput('ArrowRight', ctrl), { row: 1, column: 2 }, 0)).toBeNull()
    expect(navigate(createInput('ArrowDown', ctrl), { row: 2, column: 0 }, 0)).toBeNull()
    expect(navigate(createInput('ArrowLeft', ctrl), { row: 1, column: 0 }, 0)).toBeNull()
    expect(navigate(createInput('ArrowUp', ctrl), { row: 0, column: 0 }, 0)).toBeNull()
  })

  it('캐럿과 선택 영역에 무관하게 이동한다', () => {
    expect(
      computeMatrixNavigation(
        createInput('ArrowRight', { ctrlKey: true }),
        { row: 1, column: 0 },
        { selectionStart: 0, selectionEnd: 1 },
        createContext({ matrix: WideMatrix }),
      )?.target,
    ).toEqual({ row: 1, column: 1, caret: 0 })
  })

  it('Ctrl+Enter는 이동하지 않는다', () => {
    expect(
      navigate(createInput('Enter', { ctrlKey: true }), { row: 1, column: 0 }, 0),
    ).toBeNull()
  })
})
