// Verifies every t('key') used in src/ exists in BOTH languages and that en/bn have identical keys.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { messages } from '../src/i18n/strings.js'

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p] })
const files = walk('src').filter((f) => /\.(jsx?|mjs)$/.test(f) && !f.includes('i18n/strings'))
const used = new Set()
const dynamic = [
  ...['pending', 'approved', 'rejected'].map((s) => `status.${s}`),
  ...['pending', 'rejected'].map((s) => `status.${s}.note`),
  ...[0, 1, 2, 3, 4].map((n) => `auth.strength.${n}`),
  'res.type.book', 'res.type.note',
  ...['signup', 'upload', 'unlock', 'gift', 'revoke'].map((r) => `points.reason.${r}`),
  ...['hand', 'pen', 'hl', 'text', 'eraser'].map((x) => `reader.tool.${x}`),
  ...['search', 'ai', 'reader', 'points', 'safe', 'mobile', 'lang', 'fast'].flatMap((k) => [`about.f.${k}.t`, `about.f.${k}.d`]),
  ...['1', '2', '3', '4'].flatMap((n) => [`about.how.${n}.t`, `about.how.${n}.d`]),
  ...['admin', 'moderator', 'help', 'other'].map((g) => `about.group.${g}`),
  ...['free', 'points', 'upload', 'rejected', 'privacy', 'help'].flatMap((k) => [`about.faq.${k}.q`, `about.faq.${k}.a`]),
  ...['review', 'resource', 'other'].map((x) => `tasks.type.${x}`),
  ...['approved', 'rejected', 'uploaded', 'done'].map((x) => `tasks.result.${x}`),
]
dynamic.forEach((k) => used.add(k))
for (const f of files) {
  const src = readFileSync(f, 'utf8')
  for (const m of src.matchAll(/['"`]((?:val|err|auth|nav|home|search|filters|papers|paper|viewer|upload|mine|admin|status|res|lb|footer|verify|common|notfound|error|legal|sort|points|otp|profile|settings|unlock|reader|toast|about|ask|aip|notif|blocked|pwd|mod|tasks|staff|team|queue)\.[A-Za-z0-9_.]+)['"`]/g)) used.add(m[1])
}
let bad = 0
for (const k of used) for (const l of ['en', 'bn']) if (!(k in messages[l])) { console.log(`MISSING [${l}] ${k}`); bad++ }
for (const k of Object.keys(messages.en)) if (!(k in messages.bn)) { console.log(`bn lacks ${k}`); bad++ }
for (const k of Object.keys(messages.bn)) if (!(k in messages.en)) { console.log(`en lacks ${k}`); bad++ }
const unused = Object.keys(messages.en).filter((k) => !used.has(k))
console.log(`keys: ${Object.keys(messages.en).length} en / ${Object.keys(messages.bn).length} bn, used: ${used.size}, problems: ${bad}`)
if (unused.length) console.log('unused (harmless):', unused.join(', '))
process.exit(bad ? 1 : 0)
