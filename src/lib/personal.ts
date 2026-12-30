import { loadState, parseImportedState, saveState } from './storage'
import { personalBackupUrl } from './site'

export async function ensurePersonalBackup(): Promise<void> {
  const current = loadState()
  if (current.profile.setupComplete) return

  const response = await fetch(personalBackupUrl(), { cache: 'no-store' })
  if (!response.ok) {
    throw new Error('备份文件没有加载成功')
  }
  const next = parseImportedState(await response.text())
  saveState(next)
}
