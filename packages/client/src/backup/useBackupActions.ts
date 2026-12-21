import { useMutation, useQueryClient } from '@tanstack/react-query'
import { clearDbProgress, paintDbStep } from '../db/progress/dbProgress'
import { exportBackup, importBackup } from './backup.service'
import { downloadBackup } from './downloadBackup'
import { parseBackup } from './utils'
import { invalidateAllAcrossTabs } from '../query/invalidateAcrossTabs'

const READ_PROGRESS_LABEL = '백업 파일을 읽는 중'
const FILE_PROGRESS_LABEL = '백업 파일을 만드는 중'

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
    mutationFn: exportToDownload,
    meta: { successMessage: '내보내기를 완료했습니다' },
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

async function exportToDownload(): Promise<void> {
  try {
    const backup = await exportBackup()
    await paintDbStep(FILE_PROGRESS_LABEL)
    downloadBackup(backup)
  } finally {
    clearDbProgress()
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
