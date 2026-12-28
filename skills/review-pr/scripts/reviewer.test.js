import assert from 'node:assert/strict'
import test from 'node:test'
import { checkSource } from './policy.js'
import { publicFinding } from './report.js'
import { batches, review, validateReview } from './review.js'

test('public reports expose only the intended fields for policy and AI findings', () => {
  const [issue] = checkSource('tests/home.spec.js', "page.getByText('Hello')")
  const policy = { file: issue.file, line: issue.line, problem: issue.message, fix: undefined, unverified: undefined }
  const ai = { file: 'src/App.jsx', line: 8, problem: 'Duplicate work', fix: 'Reuse the existing result', unverified: false }
  const privateFields = { evidence: 'full line', quote: 'excerpt' }
  assert.deepEqual(publicFinding({ ...issue, ...privateFields }), policy)
  assert.deepEqual(publicFinding({ ...ai, ...privateFields }), ai)
  assert.equal(publicFinding({ unverified: true, problem: 'Unclear' }).unverified, true)
})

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

test('a call stays together when its file fits in the next batch', () => {
  const first = 'diff --git a/a.js b/a.js\n+++ b/a.js\n@@ -0,0 +1 @@\n+start()\n'
  const second = 'diff --git a/b.js b/b.js\n+++ b/b.js\n@@ -0,0 +1,2 @@\n+run(\n+  value)'
  const parts = [...batches(first + second, 140)]
  assert.equal(parts.length, 2)
  assert.deepEqual(parts[1].added, [
    { file: 'b.js', line: 1, evidence: 'run(' },
    { file: 'b.js', line: 2, evidence: '  value)' },
  ])
  assert.ok(parts[1].text.includes('+[101]run(\n+[102]  value)'))
})

test('reviews large diffs in parts and preserves file context', () => {
  const header = 'diff --git a/a.js b/a.js'
  const diff = [header, '+first change', '+second change'].join('\n')
  const parts = [...batches(diff, 48)]
  assert.equal(parts.length, 2)
  assert.ok(parts.every(part => part.text.startsWith(header)))
  assert.ok(parts[1].text.includes('+second change'))
})

test('requires a complete model response grounded in added code', () => {
  const [{ added }] = batches('+++ b/app.js\n@@ -8,2 +8,2 @@\n context\n-old()\n+newCall()')
  const finding = { source_line_id: 101, quote: 'newCall()', problem: 'Duplicate work', fix: 'Remove duplicate call' }
  const result = JSON.stringify({ findings: [finding] })
  assert.deepEqual(added, [{ file: 'app.js', line: 9, evidence: 'newCall()' }])
  assert.deepEqual(validateReview(result, added), [{ ...added[0], problem: finding.problem, fix: finding.fix }])
  assert.deepEqual(validateReview('{"findings":[]}', added), [])
  assert.equal(validateReview(result, [])[0].unverified, true)
  assert.throws(() => validateReview('{}', added))
  assert.throws(() => validateReview('incomplete', added))
})

test('SQL advice always calls for parameter binding', () => {
  const result = { source_line_id: 101, quote: "'db.query'", problem: 'SQL injection', fix: 'Escape the input' }
  const [finding] = validateReview(JSON.stringify({ findings: [result] }), [{ line: 7, evidence: 'db.query(text)' }])
  assert.match(finding.fix, /Bind values/)
  assert.doesNotMatch(finding.fix, /escape/i)
})

test('a real quote can support a blocker or an unverified claim', async () => {
  const [batch] = batches('+++ b/app.js\n@@ -0,0 +1 @@\n+runTask()')
  const answer = JSON.stringify({ findings: [
    { source_line_id: 101, quote: 'runTask()', problem: 'Duplicate work', fix: 'Remove the duplicate call' },
  ] })
  for (const verdict of ['supported', 'unsupported']) {
    const responses = [answer, JSON.stringify({ verdict, reason: 'Checked the surrounding code.' })]
    const [finding] = await review(batch, async () => responses.shift())
    assert.equal(Boolean(finding.unverified), verdict === 'unsupported')
    assert.equal(Boolean(finding.fix), verdict === 'supported')
  }
  const invalid = [answer, '{}']
  await assert.rejects(review(batch, async () => invalid.shift()), /Invalid finding verification/)
})

test('verification sees imported components used as values in another batch', async () => {
  const [icons] = batches('+++ b/icons.jsx\n@@ -0,0 +1 @@\n+export function BookIcon() {')
  const [cards] = batches([
    '+++ b/cards.jsx', '@@ -0,0 +1,3 @@',
    "+import { BookIcon } from './icons.jsx'",
    '+const card = { icon: BookIcon }',
    '+const BookIconLarge = null',
  ].join('\n'))
  const claim = { source_line_id: 101, quote: 'BookIcon()', problem: 'Unused function', fix: 'Remove it' }
  const ask = async (system, data) => {
    if (data === icons.text) return JSON.stringify({ findings: [claim] })
    const { references } = JSON.parse(data)
    assert.deepEqual(references, cards.added.slice(0, 2))
    return JSON.stringify({ verdict: 'supported', reason: 'No direct calls found.' })
  }
  const [result] = await review(icons, ask, [...icons.added, ...cards.added])
  assert.equal(result.unverified, true)
  assert.equal(result.fix, undefined)
  const responses = [JSON.stringify({ findings: [claim] }), JSON.stringify({ verdict: 'supported', reason: 'No uses.' })]
  const [noReferences] = await review(icons, async () => responses.shift())
  assert.equal(noReferences.fix, claim.fix)
})

test('a test assertion can demonstrate a test defect but cannot establish an implementation claim', async () => {
  const [batch] = batches('+++ b/report.test.js\n@@ -0,0 +1,2 @@\n+const issue = {}\n+assert.equal(publicFinding(issue).problem, issue.message)')
  const cases = [
    ['implementation_claim', 'Public finding should not include raw source.', 'Remove the raw source.'],
    ['test_defect', 'The assertion compares two undefined values.', 'Set an expected message.'],
  ]
  for (const [verdict, problem, fix] of cases) {
    const responses = [
      JSON.stringify({ findings: [{ source_line_id: 102, quote: 'publicFinding(issue)', problem, fix }] }),
      JSON.stringify({ verdict, reason: 'Checked the cited assertion.' }),
    ]
    const [finding] = await review(batch, async () => responses.shift())
    assert.equal(Boolean(finding.unverified), verdict === 'implementation_claim')
    assert.equal(finding.fix, verdict === 'test_defect' ? fix : undefined)
  }
})

test('repeated suggestions and copied fixture feedback are advisory', () => {
  const file = 'example.test.js'
  const added = [
    { file, line: 1, evidence: 'const item = loadItem()' },
    { file, line: 2, evidence: "const example = { problem: 'Missing title', fix: 'Add a title' }" },
  ]
  const findings = [
    { source_line_id: 101, quote: 'loadItem()', problem: 'Move this code', fix: 'Move this code' },
    { source_line_id: 101, quote: 'loadItem()', problem: 'Missing title', fix: 'Add a title' },
    { source_line_id: 101, quote: 'loadItem()', problem: 'Missing await', fix: 'Await loadItem()' },
  ]
  const results = validateReview(JSON.stringify({ findings }), added)
  assert.deepEqual(results.map(item => Boolean(item.unverified)), [true, true, false])
})
