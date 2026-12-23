import {join, relative, isAbsolute, sep} from 'node:path'
import {fileURLToPath} from 'node:url'

// The browser resolves its URLs relative to the distributable HTML files.
// Build tools need filesystem paths into the same directory.
const here = fileURLToPath(new URL('./', import.meta.url))
export const packageFile = (...parts) => join(here, ...parts)
export const projectFile = (...parts) => packageFile('..', '..', ...parts)
export const appFile = (...parts) => projectFile('apps', 'helia', ...parts)

// Only explicitly requested previews and diagnostic reports use this path.
export function trialFile(...parts) {
  const id = process.env.HELIA_EXPERIMENT ?? 'E1'
  if (!/^E[1-9]\d*$/.test(id)) throw new Error('Invalid experiment number: ' + id)
  const root = projectFile('experiments', id, 'output')
  const dest = join(root, ...parts)
  const subpath = relative(root, dest)
  if (subpath === '..' || subpath.startsWith('..' + sep) || isAbsolute(subpath)) {
    throw new Error('Output must stay under ' + root)
  }
  return dest
}
