import assert from 'node:assert/strict'
import test from 'node:test'
import { checkSource } from './policy.js'
import { batches, validateReview } from './review.js'

test('specs delegate selectors to page objects', () => {
  const code = "const search = page.getByRole('searchbox')"
  assert.equal(checkSource('tests/home.spec.js', code).length, 1)
  assert.deepEqual(checkSource('tests/pages/HomePage.js', code), [])
  assert.deepEqual(checkSource('tests/home.spec.js', 'await home.search.fill(term)'), [])
})

test('blocks dynamic query strings including indirect construction', () => {
  for (const code of [
    'db.prepare(`SELECT name FROM items WHERE id = ${input}`)',
    'pool.query("SELECT * FROM items ORDER BY " + sort)',
    'const statement = buildQuery(search); db.execute(statement)',
    'client.query({text: userQuery, values: []})',
  ]) {
    assert.equal(checkSource('api/search.js', code).length, 1)
  }
})

test('allows bound parameters and client-only filters', () => {
  for (const code of [
    "db.prepare('SELECT name FROM items WHERE id = ?').bind(input)",
    "client.query({text: 'SELECT name FROM items WHERE id = $1', values: [id]})",
    'items.filter(item => item.title.includes(search))',
  ]) {
    assert.deepEqual(checkSource('api/search.js', code), [])
  }
})

test('reviews large diffs in parts and preserves file context', () => {
  const header = 'diff --git a/a.js b/a.js'
  const diff = [header, '+first change', '+second change'].join('\n')
  const parts = [...batches(diff, 45)]
  assert.equal(parts.length, 2)
  assert.ok(parts.every(part => part.startsWith(header)))
  assert.ok(parts[1].includes('+second change'))
})

test('requires a complete model response grounded in added code', () => {
  const diff = '-old()\n+newCall()'
  const finding = { evidence: 'newCall()', problem: 'Duplicate work', fix: 'Remove duplicate call' }
  const result = JSON.stringify({ findings: [finding] })
  assert.deepEqual(validateReview(result, diff), [finding])
  assert.deepEqual(validateReview('{"findings":[]}', diff), [])
  assert.throws(() => validateReview(result.replace('newCall()', 'old()'), diff))
  assert.throws(() => validateReview('{}', diff))
  assert.throws(() => validateReview('incomplete', diff))
})
