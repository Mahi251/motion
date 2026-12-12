import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, statSync, renameSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const [source, destination, ...options] = process.argv.slice(2)
if (!source || !destination || options.some((option) => option !== '--khronos-concept')) {
  console.error('Usage: npm run assets:build -- <input.blend|input.glb> <output.glb> [--khronos-concept]')
  process.exit(1)
}

const output = resolve(destination)
if (resolve(source) === output) throw new Error('Choose a separate output path for the optimized vehicle.')
mkdirSync(dirname(output), { recursive: true })
const temporary = mkdtempSync(join(dirname(output), '.motion-vehicle-'))

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(command + ' exited with code ' + result.status)
}

try {
  const intermediate = join(temporary, 'blender.glb')
  const optimized = join(temporary, 'optimized.glb')
  const cli = resolve('node_modules/@gltf-transform/cli/bin/cli.js')
  run(process.env.MOTION_BLENDER || 'blender', [
    '--background', '--factory-startup', '--disable-autoexec', '--python-exit-code', '1',
    '--python', resolve('scripts/prepare_vehicle.py'), '--', resolve(source), intermediate, ...options,
  ])
  run(process.execPath, [cli, 'optimize', intermediate, optimized,
    '--compress', 'meshopt', '--texture-compress', 'webp', '--texture-size', '1024',
    '--flatten', 'false', '--join', 'false', '--palette', 'false', '--simplify', 'false'])
  run(process.execPath, [cli, 'validate', optimized])
  renameSync(optimized, output)
  console.log('Size: ' + statSync(source).size + ' → ' + statSync(output).size + ' bytes')
} finally {
  rmSync(temporary, { recursive: true, force: true })
}
