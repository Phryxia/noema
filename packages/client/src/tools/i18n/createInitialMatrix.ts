const InitialHeaders = ['한국어', '한글', '영어']
const INITIAL_DATA_ROWS = 2

export function createInitialMatrix(): string[][] {
  const dataRows = Array.from({ length: INITIAL_DATA_ROWS }, () => InitialHeaders.map(() => ''))
  return [InitialHeaders.slice(), ...dataRows]
}
