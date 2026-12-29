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

test('both SVGs resolve their own references and preserve the star field', () => {
  const { css } = require('./nordwacht.json')
  const scenes = [...css.matchAll(/url\("data:image\/svg\+xml,([^"]+)"\)/g)]
    .map(([, data]) => data.replaceAll('%23', '#').replaceAll('%3C', '<').replaceAll('%3E', '>'))
  assert.equal(scenes.length, 2)
  for (const scene of scenes) {
    const ids = [...scene.matchAll(/ id='([^']+)'/g)].map(m => m[1])
    assert.equal(new Set(ids).size, ids.length)
    for (const [, ref] of scene.matchAll(/(?:href='|url\()#([\w-]+)/g)) {
      assert.ok(ids.includes(ref), 'Missing SVG definition: '+ref)
    }
    assert.equal(scene.match(/href='#star'/g).length, 62)
    assert.match(scene, /fill='url\(#depth\)'/)
  }
  assert.match(scenes[0], /@keyframes descent/)
  assert.match(scenes[0], /animation:voyage 1200s linear 1206s infinite/)
  assert.doesNotMatch(scenes[1], /@keyframes|animation-delay|href='#fire'/)
})
