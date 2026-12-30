export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function formatDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayISO(): string {
  return formatDate(new Date())
}

export function addDays(iso: string, days: number): string {
  const date = parseISODate(iso)
  date.setDate(date.getDate() + days)
  return formatDate(date)
}

export function weekdayIndex(iso: string): number {
  return parseISODate(iso).getDay()
}

export function isSunday(iso: string): boolean {
  return weekdayIndex(iso) === 0
}

export function diffDays(from: string, to: string): number {
  const start = parseISODate(from).getTime()
  const end = parseISODate(to).getTime()
  return Math.round((end - start) / 86_400_000)
}

export function hmToMin(hm: string): number {
  const [hour, minute] = hm.split(':').map(Number)
  return hour * 60 + minute
}

export function minToHm(total: number): string {
  const normalized = ((total % 1440) + 1440) % 1440
  const hour = Math.floor(normalized / 60)
  const minute = normalized % 60
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

export function addMinutes(hm: string, minutes: number): string {
  return minToHm(hmToMin(hm) + minutes)
}

export function nowHm(): string {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}

export function nowMinutes(): number {
  const now = new Date()
  return now.getHours() * 60 + now.getMinutes()
}

export function inRange(date: string, start: string, end: string): boolean {
  return date >= start && date <= end
}

export function formatCNDate(iso: string): string {
  const date = parseISODate(iso)
  const week = ['日', '一', '二', '三', '四', '五', '六'][date.getDay()]
  return `${date.getMonth() + 1}月${date.getDate()}日 周${week}`
}

export function formatCNShort(iso: string): string {
  const date = parseISODate(iso)
  return `${date.getMonth() + 1}/${date.getDate()}`
}

export function mondayOf(iso: string): string {
  const date = parseISODate(iso)
  const day = date.getDay()
  const offset = day === 0 ? -6 : 1 - day
  date.setDate(date.getDate() + offset)
  return formatDate(date)
}

export function clampDate(iso: string, start: string, end: string): string {
  if (iso < start) return start
  if (iso > end) return end
  return iso
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function sumScores(scores: {
  语文: number
  数学: number
  英语: number
  物理: number
  化学: number
  地理: number
}): number {
  return scores.语文 + scores.数学 + scores.英语 + scores.物理 + scores.化学 + scores.地理
}
