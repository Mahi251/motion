// Collect license texts of every production dependency bundled into the site: node scripts/notices.mjs
import { execSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const tree = JSON.parse(execSync('npm ls --omit=dev --all --json', { encoding: 'utf8', maxBuffer: 1 << 26 }))
const packages = new Map()
;(function walk(dependencies = {}) {
  for (const [name, info] of Object.entries(dependencies)) {
    if (!info.version || packages.has(name + '@' + info.version)) continue
    packages.set(name + '@' + info.version, name)
    walk(info.dependencies)
  }
})(tree.dependencies)

const sections = []
for (const [id, name] of [...packages].sort(([a], [b]) => a.localeCompare(b))) {
  const folder = join('node_modules', name)
  if (!existsSync(folder)) continue
  const manifest = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'))
  const file = readdirSync(folder).find(entry => /^(licen[cs]e|copying)(\.(md|txt))?$/i.test(entry))
  const text = file ? readFileSync(join(folder, file), 'utf8').trim() : 'License: ' + (manifest.license ?? 'see package')
  sections.push(`${id} (${manifest.license ?? 'unknown'})\n${manifest.homepage ?? manifest.repository?.url ?? ''}\n\n${text}`)
}
const header = 'MOTION third-party software notices\n\nThe site bundles the following open-source packages. Each notice is reproduced from the installed package.\n'
writeFileSync('public/licenses/third-party.txt', header + '\n' + sections.join('\n\n' + '-'.repeat(72) + '\n\n') + '\n')
console.log(sections.length, 'packages → public/licenses/third-party.txt')
