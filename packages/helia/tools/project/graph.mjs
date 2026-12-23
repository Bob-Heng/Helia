import {readdirSync} from 'node:fs'
import {relative, join} from 'node:path'
import {build} from 'esbuild'
import {packageFile} from '../../paths.mjs'

const roots = ['src', 'tools']
const slash = file => file.replaceAll('\\', '/')
export const sources = inputs => Object.keys(inputs).filter(f => f.startsWith('src/')).sort()

function filesIn(dir) {
  if (/\.m?js$/.test(dir)) return [dir]
  return readdirSync(packageFile(dir), {recursive: true, withFileTypes: true})
    .filter(entry => entry.isFile())
    .map(entry => slash(relative(packageFile(), join(entry.parentPath, entry.name))))
}

// Parse every entry in one in-memory build. Splitting avoids rebundling the same
// city for each test. None of the offline tools, film scripts or tests execute.
export async function scan(extraRoots = []) {
  const files = new Set([...roots, 'content', ...extraRoots].flatMap(filesIn).concat('paths.mjs'))
  const entryPoints = [...files].filter(f => /\.m?js$/.test(f) && !f.startsWith('content/'))
  const {metafile, warnings} = await build({
    absWorkingDir: packageFile(), entryPoints, bundle: true, splitting: true,
    platform: 'node', format: 'esm', packages: 'external', metafile: true,
    write: false, outdir: 'work/.structure', logLevel: 'silent', legalComments: 'none',
  })
  const inputs = metafile.inputs
  const issues = warnings.map(w => [w.location?.file, w.text].join(' '))
  return {inputs, issues, files}
}

export function references(inputs, file) {
  if (!Object.hasOwn(inputs, file)) throw new Error('Expected a file path within packages/helia: ' + file)
  return {
    file,
    imports: inputs[file].imports.map(dep => dep.path).sort(),
    usedBy: Object.keys(inputs).filter(f => inputs[f].imports.some(e => e.path === file)).sort(),
  }
}

if (import.meta.main) {
  const file = (process.argv[2] ?? '').replaceAll('\\', '/').replace(/^(\.\/)?(packages\/helia\/)?/, '')
  if (!file) throw new Error('Usage: npm run deps -- src/path/to/file.js')
  const {inputs} = await scan()
  console.log(JSON.stringify(references(inputs, file), null, 2))
}
