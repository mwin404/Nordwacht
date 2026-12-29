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
  const fallback = css.split('@media(prefers-reduced-motion:reduce)')[1]
  assert.match(fallback, /background:radial-gradient/)
  assert.doesNotMatch(fallback, /url\(|animation:/)
  assert.doesNotMatch(css, /<\/style/i)
  assert.ok(fs.readFileSync(path.join(__dirname, 'nordwacht.html'), 'utf8').includes(css))
})

test('the single SVG preserves references, animations and all 62 stars', () => {
  const { css } = require('./nordwacht.json')
  const images = [...css.matchAll(/url\("data:image\/svg\+xml,([^"]+)"\)/g)]
  assert.equal(images.length, 1)
  const scene = images[0][1].replaceAll('%23', '#').replaceAll('%3C', '<')
  const stack = []
  for (const [tag, closing, name] of scene.matchAll(/<(\/?)([\w-]+)\b[^>]*>/g)) {
    if (closing) assert.equal(stack.pop(), name, 'Unexpected closing tag ' + tag)
    else if (!tag.endsWith('/>')) stack.push(name)
  }
  assert.deepEqual(stack, [])
  const ids = [...scene.matchAll(/ id='([^']+)'/g)].map(m => m[1])
  assert.equal(new Set(ids).size, ids.length)
  for (const [, ref] of scene.matchAll(/(?:href='|url\()#([\w-]+)/g)) {
    assert.ok(ids.includes(ref), 'Missing SVG definition: '+ref)
  }
  const names = new Set([...scene.matchAll(/@keyframes ([\w-]+)/g)].map(m => m[1]))
  for (const [, name] of scene.matchAll(/animation:([\w-]+)/g)) {
    assert.ok(name === 'none' || names.has(name), 'Unknown animation: '+name)
  }
  const star = scene.match(/<rect id='(\w+)' width='2' height='2' fill='#94b6d1'/)[1]
  assert.equal(scene.split("href='#"+star+"'").length-1, 62)
})

test('major events stay separated over their shared hourly cycle', () => {
  const { css } = require('./nordwacht.json')
  const windows = []
  // Include the comet descent and burning pines, and the final avalanche ripple.
  for (const [period, delay, start, end, easing='linear'] of [
    [300, -22, 275.9, 296.5],
    [240, 244.4, 240, 256.1, 'ease-out'],
    [1200, 1217, 1217, 1237],
    [3600, 3641, 3641, 3659]
  ]) {
    assert.ok(css.includes(` ${period}s ${easing} ${delay}s infinite`))
    for (let t=start; t<7200; t+=period) windows.push([t,t+end-start])
  }
  assert.ok(css.includes(' 300s ease-out 278s infinite'))
  assert.ok(css.includes(' 420s linear 436s infinite'))
  windows.sort((a,b)=>a[0]-b[0])
  for (let i=1; i<windows.length; i++) assert.ok(windows[i-1][1] <= windows[i][0])
})
