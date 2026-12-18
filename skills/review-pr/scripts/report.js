import { writeFileSync } from 'node:fs'

export function saveReport(findings, { skippedAI = false } = {}) {
  const { PR_NUMBER, REVIEW_REPORT } = process.env
  if (!REVIEW_REPORT) return
  const report = {
    pr: Number(PR_NUMBER),
    skippedAI,
    findings: findings.map(({ file, line, problem, fix, unverified }) =>
      ({ file, line, problem, fix, unverified })),
  }
  writeFileSync(REVIEW_REPORT, JSON.stringify(report))
}
