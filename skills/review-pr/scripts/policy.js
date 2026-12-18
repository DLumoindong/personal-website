import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { parseSync } from 'rolldown/utils'
import { saveReport } from './report.js'

const locator = /^(locator|frameLocator|goto|getBy(Role|Text|Label|Placeholder|Title|AltText|TestId))$/
const sqlMethod = /^(query|execute|prepare|raw|\$(query|execute)RawUnsafe)$/

function isStaticSql(node) {
  if (node.type === 'Literal') return typeof node.value === 'string'
  if (node.type === 'TemplateLiteral') return node.expressions.length === 0
  if (node.type === 'ObjectExpression') {
    const text = node.properties.find(p => p.key?.name === 'text' || p.key?.name === 'sql')
    return !!text && isStaticSql(text.value) && !node.properties.some(p => p.type === 'SpreadElement')
  }
  return false
}

function* walk(node) {
  if (!node || typeof node !== 'object') return
  if (node.type === 'CallExpression') yield node
  for (const child of Object.values(node)) yield* walk(child)
}

export function checkSource(file, source) {
  const { program, errors } = parseSync(file, source)
  if (errors.length) throw new Error(`Cannot review ${file}: ${errors[0].message}`)
  const issues = []
  const isTest = /(^|\/)(tests|e2e)\/|\.(spec|test)\./.test(file)
  for (const call of walk(program)) {
    const { callee, arguments: args } = call
    const method = callee.computed ? callee.property?.value : callee.property?.name
    const line = source.slice(0, call.start).split('\n').length
    if (isTest && !file.startsWith('tests/pages/') && locator.test(method)) {
      issues.push({ file, line, message: 'Move Playwright locators and navigation into tests/pages/.' })
    }

    const receiver = callee.object?.name ?? callee.object?.property?.name
    const database = /^(db|database|pool|conn|connection|client|sqlite|sql|transaction|tx)$/i.test(receiver)
    const query = method ?? callee.name
    const sql = args[0]
    if (!sql || isStaticSql(sql)) continue
    const looksLikeSql = /\b(select|insert|update|delete|replace|where|from|order by)\b/i.test(source.slice(sql.start, sql.end))
    if ((database && /^(exec|run|all|get|each)$/.test(query)) ||
        (sqlMethod.test(query) && (database || looksLikeSql || query.endsWith('RawUnsafe')))) {
      issues.push({ file, line, message: 'Use fixed SQL with bound values. Map dynamic identifiers to fixed choices.' })
    }
  }
  return issues
}

if (import.meta.main) {
  const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0')
  const findings = files
    .filter(file => /\.[cm]?[jt]sx?$/.test(file))
    .flatMap(file => checkSource(file, readFileSync(file, 'utf8')))
  if (findings.length) {
    for (const issue of findings) console.error(JSON.stringify(issue))
    saveReport(findings, { skippedAI: true })
    process.exitCode = 1
  }
}
