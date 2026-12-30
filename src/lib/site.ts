export function isPersonalSite(): boolean {
  const path = window.location.pathname.replace(/\/+$/, '')
  if (path.endsWith('/me')) return true
  return new URLSearchParams(window.location.search).get('me') === '1'
}

export function storageKey(): string {
  return isPersonalSite() ? 'gaokao-sprint-personal-v1' : 'gaokao-sprint-v1'
}

export function personalBackupUrl(): string {
  const path = window.location.pathname.replace(/\/+$/, '')
  if (path.endsWith('/me')) return './backup.json'
  return './me/backup.json'
}
