import { useMutation, useQueryClient } from '@tanstack/react-query'
import { openNoemaDB } from '../db/openNoemaDB'
import { DbSteps } from '../db/progress/consts'
import { beginDbJob, clearDbProgress, paintDbStep } from '../db/progress/dbProgress'
import { exportBackup, IMPORT_TITLE, importBackup } from './backup.service'
import { downloadBackup } from './downloadBackup'
import { parseBackup } from './utils'
import { invalidateAllAcrossTabs } from '../query/invalidateAcrossTabs'

const EXPORT_TITLE = '백업을 내보내고 있습니다'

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
  await openNoemaDB()
  beginDbJob(EXPORT_TITLE, [DbSteps.readStores, DbSteps.encodeBackup, DbSteps.createBackupFile])
  try {
    const backup = await exportBackup()
    await paintDbStep(DbSteps.createBackupFile)
    downloadBackup(backup)
  } finally {
    clearDbProgress()
  }
}

async function readAndImport(file: File): Promise<void> {
  await openNoemaDB()
  beginDbJob(IMPORT_TITLE, [DbSteps.readBackupFile])
  await paintDbStep(DbSteps.readBackupFile)
  try {
    await importBackup(parseBackup(await file.text()))
  } finally {
    clearDbProgress()
  }
}
