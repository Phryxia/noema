export interface KeywordMatcher {
  checkIsExact: (text: string) => boolean
  checkIsPartial: (text: string) => boolean
}

const PARTIAL_UNIT_LENGTH = 2

export function createKeywordMatcher(query: string): KeywordMatcher {
  const units = createConsecutiveUnits(query)
  return {
    checkIsExact: (text) => text.includes(query),
    checkIsPartial: (text) => units.some((unit) => text.includes(unit)),
  }
}

function createConsecutiveUnits(query: string): string[] {
  const characters = Array.from(query)
  const units: string[] = []
  for (let start = 0; start + PARTIAL_UNIT_LENGTH <= characters.length; start += 1) {
    units.push(characters.slice(start, start + PARTIAL_UNIT_LENGTH).join(''))
  }
  return units
}
