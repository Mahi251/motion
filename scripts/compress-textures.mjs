// Re-encode the residence's 1K Poly Haven maps as WebP. Normal maps keep a higher quality to protect detail.
// sharp ships with @gltf-transform/cli: npm install --prefix .motion-tools/gltf-transform @gltf-transform/cli@4
// Usage: node scripts/compress-textures.mjs <folder with the source JPEGs> public/assets/phase3
import { createRequire } from 'node:module'
import { readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

const require = createRequire(resolve('.motion-tools/gltf-transform/package.json'))
const sharp = require('sharp')
const [source, target] = process.argv.slice(2)
if (!source || !target) throw new Error('Usage: node scripts/compress-textures.mjs <source folder> <target folder>')

for (const name of readdirSync(source).filter(file => file.endsWith('.jpg'))) {
  const detail = /normal|rough/.test(name)
  const output = join(target, name.replace(/\.jpg$/, '.webp'))
  await sharp(join(source, name)).webp({ quality: detail ? 90 : 84, effort: 6 }).toFile(output)
  console.log(name, statSync(join(source, name)).size, '→', output, statSync(output).size)
}
