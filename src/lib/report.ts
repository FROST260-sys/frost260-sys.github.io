import type { AdjacentMatch, Assessment } from './scoring'
import { bandCopy, demandLabel, formatSalary, TAG_META } from './scoring'
import type { PlanWeek } from './plan'
import { planKey } from './plan'
import type { AppState } from './storage'
import type { Role } from '../data/roles'
import { readiness } from './readiness'

function esc(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] ?? char))
}

export function buildReportHtml(input: {
  state: AppState
  assessment: Assessment
  matches: AdjacentMatch[]
  plan: PlanWeek[]
  target: Role | null
}): string {
  const { state, assessment, matches, plan, target } = input
  const read = readiness({ state, assessment, target: matches.find((match) => match.role.id === target?.id) ?? null, plan })
  const created = new Date(assessment.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
  const hours = Math.round(assessment.tasks.reduce((sum, task) => sum + task.weight * task.exposure, 0) / Math.max(1, assessment.tasks.reduce((sum, task) => sum + task.weight, 0)) * 38)
  const keys = target ? plan.flatMap((week) => week.tasks.map((task) => planKey(target.id, week.id, task.id))) : []
  const done = keys.filter((key) => state.progress[key]).length

  const driverRows = assessment.drivers.map((driver) => '<tr><td>' + esc(driver.label) + '</td><td class="num">' + Math.round(driver.exposure * 100) + '%</td><td class="num">' + driver.weight + '</td><td>' + esc(TAG_META[driver.tag].label) + '</td></tr>').join('')
  const moatRows = assessment.moats.map((moat) => '<tr><td>' + esc(moat.label) + '</td><td class="num">' + Math.round((1 - moat.exposure) * 100) + '%</td><td class="num">' + moat.weight + '</td><td>' + esc(TAG_META[moat.tag].label) + '</td></tr>').join('')
  const matchRows = matches.map((match) => '<tr><td><strong>' + esc(match.role.title) + '</strong><br><span class="muted">' + esc(match.role.family) + '</span></td><td class="num">' + match.match + '%</td><td class="num">' + match.exposure + '</td><td>' + esc(formatSalary(match.salary)) + '</td><td>' + esc(demandLabel(match.demand)) + '</td></tr>').join('')
  const planBlocks = plan.map((week, index) => {
    const rows = week.tasks.map((task) => {
      const key = target ? planKey(target.id, week.id, task.id) : ''
      const checked = key && state.progress[key] ? '☑' : '☐'
      return '<li><span class="box">' + checked + '</span><div><strong>' + esc(task.label) + '</strong><span class="muted"> · ' + task.minutes + ' min</span><p>' + esc(task.detail) + '</p></div></li>'
    }).join('')
    return '<section class="week"><h3>Week ' + (index + 1) + ' — ' + esc(week.title) + '</h3><p class="muted">' + esc(week.outcome) + '</p><ul class="plan">' + rows + '</ul><p class="artifact"><strong>Artifact:</strong> ' + esc(week.artifact) + '</p><p class="artifact"><strong>Outreach:</strong> ' + esc(week.outreach) + '</p></section>'
  }).join('')
  const appRows = state.tracker.length
    ? state.tracker.map((item) => '<tr><td>' + esc(item.company) + '</td><td>' + esc(item.role) + '</td><td>' + esc(item.status) + '</td><td>' + new Date(item.createdAt).toLocaleDateString() + '</td></tr>').join('')
    : '<tr><td colspan="4" class="muted">No applications tracked yet.</td></tr>'

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Adjacent report — ${esc(assessment.roleTitle)}</title>
<style>
  :root { --ink:#101214; --paper:#F7F4EA; --muted:#5C6470; --line:#D8D3C4; --lime:#5A7A00; --coral:#B23A2C; }
  * { box-sizing:border-box; }
  body { margin:0; padding:40px 28px; background:var(--paper); color:var(--ink); font:15px/1.55 ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif; }
  .sheet { max-width:820px; margin:0 auto; }
  header { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2px solid var(--ink); padding-bottom:16px; margin-bottom:24px; }
  .brand { font-weight:800; letter-spacing:-0.02em; font-size:22px; }
  .brand span { color:var(--lime); }
  .meta { text-align:right; font:11px/1.5 ui-monospace, Consolas, monospace; color:var(--muted); text-transform:uppercase; letter-spacing:.08em; }
  h1 { font-size:34px; line-height:1.1; letter-spacing:-0.03em; margin:0 0 6px; }
  h2 { font-size:19px; margin:34px 0 10px; letter-spacing:-0.01em; }
  h3 { font-size:15px; margin:18px 0 4px; }
  p { margin:6px 0; }
  .lede { color:var(--muted); max-width:640px; }
  .score-row { display:flex; gap:24px; align-items:baseline; margin:18px 0 8px; }
  .big { font-size:72px; font-weight:800; letter-spacing:-0.05em; line-height:1; }
  .band { font:12px ui-monospace, Consolas, monospace; text-transform:uppercase; letter-spacing:.1em; }
  table { width:100%; border-collapse:collapse; margin-top:8px; }
  th, td { text-align:left; padding:8px 10px; border-bottom:1px solid var(--line); vertical-align:top; font-size:13px; }
  th { font:10px ui-monospace, Consolas, monospace; text-transform:uppercase; letter-spacing:.1em; color:var(--muted); }
  td.num { text-align:right; font-variant-numeric:tabular-nums; white-space:nowrap; }
  .muted { color:var(--muted); }
  .grid { display:grid; grid-template-columns:1fr 1fr; gap:26px; }
  .week { border:1px solid var(--line); border-radius:10px; padding:14px 18px; margin:12px 0; break-inside:avoid; }
  ul.plan { list-style:none; padding:0; margin:8px 0; }
  ul.plan li { display:flex; gap:10px; padding:6px 0; border-bottom:1px dashed var(--line); }
  ul.plan li:last-child { border-bottom:0; }
  .box { font-size:16px; line-height:1.2; }
  .artifact { font-size:12px; color:var(--muted); margin-top:4px; }
  .readiness { display:flex; gap:18px; align-items:center; border:1px solid var(--line); border-radius:10px; padding:14px 18px; margin-top:12px; }
  .readiness strong { font-size:30px; letter-spacing:-0.03em; }
  .pill { display:inline-block; border:1px solid var(--line); border-radius:999px; padding:2px 8px; font:10px ui-monospace, Consolas, monospace; text-transform:uppercase; letter-spacing:.08em; }
  footer { margin-top:36px; border-top:1px solid var(--line); padding-top:12px; font-size:11px; color:var(--muted); }
  @media print { body { padding:0; background:#fff; } .sheet { max-width:none; } .week { break-inside:avoid; } }
</style></head>
<body><div class="sheet">
<header><div><div class="brand">adjacent<span>.</span></div><div class="muted" style="font-size:12px">Task-level exposure report</div></div><div class="meta">Generated ${new Date().toLocaleDateString()}<br>${esc(created)}</div></header>
<h1>${esc(assessment.roleTitle)}</h1>
<p class="lede">${esc(bandCopy(assessment.band))}</p>
<div class="score-row"><div class="big">${assessment.score}</div><div><div class="band">${assessment.band} exposure · ${assessment.confidence} confidence</div><div class="muted">≈ ${hours} hours a week exposed · ${assessment.tasks.length} tasks scored</div></div></div>
<div class="readiness"><strong>${read.score}</strong><div><div class="band">${read.band} · readiness</div><p class="muted">${esc(read.next)}</p></div></div>

<h2>What is driving the score</h2>
<table><thead><tr><th>Task</th><th>Exposure</th><th>Weight</th><th>Tag</th></tr></thead><tbody>${driverRows}</tbody></table>

<h2>What protects you</h2>
<table><thead><tr><th>Task</th><th>Human margin</th><th>Weight</th><th>Tag</th></tr></thead><tbody>${moatRows}</tbody></table>

<h2>Three adjacent moves</h2>
<table><thead><tr><th>Role</th><th>Match</th><th>Exposure</th><th>Salary</th><th>Demand</th></tr></thead><tbody>${matchRows}</tbody></table>

<h2>The 30-day plan${target ? ' — ' + esc(target.title) : ''}</h2>
<p class="muted">${done} of ${keys.length} tasks checked at export time.</p>
${planBlocks || '<p class="muted">No target selected.</p>'}

<h2>Applications</h2>
<table><thead><tr><th>Company</th><th>Role</th><th>Status</th><th>Added</th></tr></thead><tbody>${appRows}</tbody></table>

<footer><p>Estimates only — not career, legal, or financial advice. Salary ranges are illustrative US base ranges; demand is a national signal. The method and limits are published in the app.</p><p>Built by Olivia — https://discord.gg/ojailbreaks</p></footer>
</div></body></html>`
}
