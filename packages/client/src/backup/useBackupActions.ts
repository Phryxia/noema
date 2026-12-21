import { useMutation, useQueryClient } from '@tanstack/react-query'
import { clearDbProgress, paintDbStep } from '../db/progress/dbProgress'
import { exportBackup, importBackup } from './backup.service'
import { downloadBackup } from './downloadBackup'
import { parseBackup } from './utils'
import { invalidateAllAcrossTabs } from '../query/invalidateAcrossTabs'

const READ_PROGRESS_LABEL = '백업 파일을 읽는 중'

interface BackupActions {
  isBusy: boolean
  isExporting: boolean
  isImporting: boolean
  exportToFile: () => void
  importFromFile: (file: File) => void
}

export function useBackupActions(): BackupActions {
  const queryClient = useQueryClient()

  const { mutate: exportToFile, isPending: isExporting } = useMutation({
    mutationFn: exportBackup,
    meta: { successMessage: '내보내기를 완료했습니다' },
    onSuccess: (backup) => downloadBackup(backup),
  })

  const { mutate: importFromFile, isPending: isImporting } = useMutation({
    mutationFn: readAndImport,
    meta: { successMessage: '가져오기를 완료했습니다', changedConcern: 'backup' },
    onSuccess: () => invalidateAllAcrossTabs(queryClient),
  })

  return {
    isBusy: isExporting || isImporting,
    isExporting,
    isImporting,
    exportToFile: (): void => exportToFile(),
    importFromFile,
  }
}

async function readAndImport(file: File): Promise<void> {
  await paintDbStep(READ_PROGRESS_LABEL)
  try {
    await importBackup(parseBackup(await file.text()))
  } finally {
    clearDbProgress()
  }
}
