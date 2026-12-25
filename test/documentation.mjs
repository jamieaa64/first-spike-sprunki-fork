import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const docs = resolve(root, 'docs')
const index = resolve(docs, 'README.md')
const chapters = readdirSync(docs)
  .filter((name) => name.endsWith('.md'))
  .map((name) => resolve(docs, name))

// Covers the inline Markdown links and simple headings used by the handbook.
// No requests to external sites or private repository links.
function anchors(markdown) {
  const ids = new Set()
  for (const [, heading] of markdown.matchAll(/^#+ (.+)$/gm)) {
    const base = heading
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N} _-]/gu, '')
      .replaceAll(' ', '-')
    let id = base
    for (let n = 1; ids.has(id); n++) id = base + '-' + n
    ids.add(id)
  }
  return ids
}

test('handbook links reach files and local headings', () => {
  const errors = []
  const linked = new Set()
  let count = 0
  for (const file of [resolve(root, 'README.md'), ...chapters]) {
    const text = readFileSync(file, 'utf8')
    for (const [, href] of text.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^[a-z]+:/i.test(href)) continue
      const [path, fragment] = href.split('#')
      const dest = path
        ? resolve(dirname(file), decodeURIComponent(path))
        : file
      const label = basename(file) + ' → ' + href
      if (file === index) linked.add(dest)
      count++
      if (!existsSync(dest)) errors.push('Missing file ' + label)
      else if (
        fragment &&
        !anchors(readFileSync(dest, 'utf8')).has(decodeURIComponent(fragment))
      )
        errors.push('Missing heading ' + label)
    }
  }
  for (const file of chapters)
    if (file !== index && !linked.has(file))
      errors.push('Add ' + basename(file) + ' to docs/README.md')
  assert.ok(count > 0)
  assert.deepEqual(errors, [])
})
