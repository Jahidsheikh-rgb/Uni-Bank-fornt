import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fromScreen, hits, refWidth, simplify, toScreen } from './annotations.js'

test('toScreen/fromScreen are inverses for every rotation and aspect', () => {
  for (const rot of [0, 90, 180, 270]) for (const [w, h] of [[600, 850], [850, 600]]) for (const [u, v] of [[0, 0], [1, 1], [0.25, 0.8], [0.5, 0.5]]) {
    const [x, y] = toScreen(u, v, rot, w, h)
    const [u2, v2] = fromScreen(x, y, rot, w, h)
    assert.ok(Math.abs(u - u2) < 1e-9 && Math.abs(v - v2) < 1e-9, `rot ${rot}`)
  }
})
test('rotating 90° clockwise moves the page top-left corner to the top-right', () => {
  assert.deepEqual(toScreen(0, 0, 90, 600, 850), [600, 0])
  assert.deepEqual(toScreen(0, 0, 180, 600, 850), [600, 850])
  assert.deepEqual(toScreen(0, 0, 270, 600, 850), [0, 850])
})
test('refWidth is the unrotated width', () => {
  assert.equal(refWidth(0, 600, 850), 600)
  assert.equal(refWidth(90, 850, 600), 600)
})
test('simplify keeps endpoints, drops near-duplicates, rounds', () => {
  const pts = [[0.1, 0.1], [0.10001, 0.10001], [0.2, 0.2], [0.200001, 0.2], [0.3, 0.3]]
  const s = simplify(pts)
  assert.deepEqual(s, [[0.1, 0.1], [0.2, 0.2], [0.3, 0.3]])
  assert.deepEqual(simplify([[0.123456, 0.654321]]), [[0.1235, 0.6543]])
})
test('eraser hit-testing: near the stroke hits, far misses, text boxes hit', () => {
  const stroke = { t: 'pen', w: 0.0032, pts: [[0.1, 0.1], [0.5, 0.1]] }
  assert.equal(hits(stroke, 0.3, 0.1, 0.012), true)
  assert.equal(hits(stroke, 0.3, 0.12, 0.012), false)
  assert.equal(hits({ t: 'pen', w: 0.01, pts: [[0.5, 0.5]] }, 0.505, 0.5, 0.012), true)
  const text = { t: 'text', u: 0.2, v: 0.2, s: 0.022, text: 'hello' }
  assert.equal(hits(text, 0.22, 0.205, 0.012), true)
  assert.equal(hits(text, 0.8, 0.8, 0.012), false)
})
