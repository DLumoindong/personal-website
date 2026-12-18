import { writeFileSync } from 'node:fs'

// Forward only the review details intended for the public PR discussion.
export function publicFinding({ file, line, problem, message, fix, unverified }) {
  return { file, line, problem: problem ?? message, fix, unverified }
}

export function saveReport(findings, { skippedAI = false } = {}) {
  const { PR_NUMBER, REVIEW_REPORT } = process.env
  if (!REVIEW_REPORT) return
  const report = {
    pr: Number(PR_NUMBER),
    skippedAI,
    findings: findings.map(publicFinding),
  }
  writeFileSync(REVIEW_REPORT, JSON.stringify(report))
}
