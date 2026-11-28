import { mkdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

// `mastra dev` runs from src/mastra/public, and `mastra build` copies everything in that
// folder into the deployable output. Relative paths like `notes/` or `mastra.db` therefore end up
// inside the build, database included. Resolve runtime data from the project root instead.
// Override with APP_DATA_ROOT (for example when running the built output on another machine).
function findProjectRoot(): string {
  let dir = process.cwd()
  for (;;) {
    if (existsSync(join(dir, 'src', 'mastra', 'index.ts'))) return dir
    const parent = dirname(dir)
    if (parent === dir) return process.cwd()
    dir = parent
  }
}

export const DATA_ROOT = process.env.APP_DATA_ROOT ?? findProjectRoot()

export const NOTES_DIR = join(DATA_ROOT, 'notes')
export const DIGESTS_DIR = join(DATA_ROOT, 'digests')

const DB_DIR = join(DATA_ROOT, '.data')
mkdirSync(DB_DIR, { recursive: true })
export const DB_URL = pathToFileURL(join(DB_DIR, 'mastra.db')).href
