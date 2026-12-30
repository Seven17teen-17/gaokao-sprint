import fs from 'node:fs'
import path from 'node:path'

const dist = path.resolve('dist')
const indexPath = path.join(dist, 'index.html')
if (!fs.existsSync(indexPath)) {
  console.error('dist/index.html is missing. Run npm run build first.')
  process.exit(1)
}

let backup = process.env.PERSONAL_BACKUP_JSON
if (!backup && process.env.PERSONAL_BACKUP_FILE) {
  backup = fs.readFileSync(process.env.PERSONAL_BACKUP_FILE, 'utf8')
}
if (!backup) {
  console.error('Missing PERSONAL_BACKUP_JSON or PERSONAL_BACKUP_FILE.')
  process.exit(1)
}

JSON.parse(backup)

const html = fs.readFileSync(indexPath, 'utf8')
const personalHtml = html
  .replaceAll('href="./', 'href="../')
  .replaceAll('src="./', 'src="../')
  .replace('</title>', '</title>\n    <meta name="robots" content="noindex, nofollow" />')

const meDir = path.join(dist, 'me')
fs.mkdirSync(meDir, { recursive: true })
fs.writeFileSync(path.join(meDir, 'index.html'), personalHtml)
fs.writeFileSync(path.join(meDir, 'backup.json'), backup)
console.log('Wrote personal site to dist/me')
