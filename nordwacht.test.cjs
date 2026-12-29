const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

test('the generator reproduces both published files', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nordwacht-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  const script = path.join(dir, 'nordwacht.cjs')
  fs.copyFileSync(path.join(__dirname, 'nordwacht.cjs'), script)
  execFileSync(process.execPath, [script], { cwd: dir })
  for (const file of ['nordwacht.json', 'nordwacht.html']) {
    assert.ok(fs.readFileSync(path.join(dir, file)).equals(fs.readFileSync(path.join(__dirname, file))), 'Regenerate ' + file)
  }
})

test('the import contains a self-contained dark theme and a static alternative', () => {
  const { version, id, colors, appearance, css } = require('./nordwacht.json')
  assert.equal(version, 1)
  assert.equal(id, 'nordwacht')
  assert.equal(appearance, 'dark')
  for (const key of ['accent', 'canvas']) assert.match(colors[key], /^#[a-f0-9]{6}$/i)
  assert.ok(css.length <= 100000)
  assert.doesNotMatch(css, /@import|image-set\(|url\(["']?(?!data:|#)[a-z]+:/i)
  assert.match(css, /@media\(prefers-reduced-motion:reduce\).*background-image:.*animation:none!important/)
  assert.ok(fs.readFileSync(path.join(__dirname, 'nordwacht.html'), 'utf8').includes(css))
})
