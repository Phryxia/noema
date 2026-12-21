export const DbSteps = {
  prepareUpgrade: '저장된 데이터를 확인하는 중',
  readBackupFile: '백업 파일을 읽는 중',
  clearStores: '기존 데이터를 지우는 중',
  writeBackup: '백업을 쓰는 중',
  loadLegacy: '옛 데이터를 읽는 중',
  convertLegacy: '새 형식으로 바꾸는 중',
  writeConverted: '바꾼 데이터를 쓰는 중',
  moveSideStores: '최근 목록과 쌍방관계를 옮기는 중',
  rewriteLinks: '본문의 링크를 고치는 중',
  fillWordValues: '단어 문자열을 채우는 중',
  countStatistics: '통계를 다시 세는 중',
  commit: '저장을 마무리하는 중',
  readStores: '저장된 데이터를 읽는 중',
  encodeBackup: '백업을 만드는 중',
  createBackupFile: '백업 파일을 만드는 중',
} as const

export const LegacyConversionSteps: DbStep[] = [
  DbSteps.loadLegacy,
  DbSteps.convertLegacy,
  DbSteps.writeConverted,
]

export type DbStep = (typeof DbSteps)[keyof typeof DbSteps]
