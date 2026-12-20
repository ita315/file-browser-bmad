#!/usr/bin/env node
// TeammateIdle hook: חברת צוות לא עוברת ל-idle כש-`npm run check` אדום.
// אדום -> exit 2: ה-stderr נשלח לחברת הצוות כמשוב, והיא ממשיכה לעבוד.
// הגנה מלולאה: אחרי MAX_BLOCKS חסימות לאותה חברת צוות באותו סשן, נותנים לעבור.
// ירוק, או אין שינויים -> exit 0 בלי מילה. כל תקלה בסקריפט עצמו -> exit 0.
// כל הפעלה נרשמת ל-logs/agent-audit-YYYY-MM.jsonl, עם שם חברת הצוות.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, appendFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { stripVTControlCharacters } from 'node:util';

const MAX_BLOCKS = 3;
const MAX_LINES = 40;

function tailOf(output) {
  const lines = stripVTControlCharacters(output).split('\n').filter((l) => l.trim() !== '');
  return lines.slice(-MAX_LINES).join('\n');
}

function log(projectDir, entry) {
  try {
    const dir = path.join(projectDir, 'logs');
    mkdirSync(dir, { recursive: true });
    const now = new Date();
    const file = path.join(dir, `agent-audit-${now.toISOString().slice(0, 7)}.jsonl`);
    appendFileSync(file, JSON.stringify({ ts: now.toISOString(), event: 'TeammateIdle', ...entry }) + '\n');
  } catch {
    // לוג שנכשל לא תוקע את הסשן
  }
}

let data = {};
try {
  data = JSON.parse(readFileSync(0, 'utf8') || '{}');
} catch {
  data = {};
}
const projectDir = path.resolve(process.env.CLAUDE_PROJECT_DIR || data.cwd || process.cwd());
const teammate = data.teammate_name ?? data.agent_name ?? data.name ?? 'unknown';
const base = { session: data.session_id ?? null, teammate, team: data.team_name ?? null, fields: Object.keys(data) };

try {
  // 1. אין שינויים -> לא בודקים.
  const status = spawnSync('git', ['status', '--porcelain'], { cwd: projectDir, encoding: 'utf8' });
  if (status.error || status.status !== 0 || status.stdout.trim() === '') {
    log(projectDir, { ...base, result: 'pass-no-changes' });
    process.exit(0);
  }

  // 2. יש שינויים -> npm run check.
  const check = spawnSync('npm', ['run', 'check'], {
    cwd: projectDir,
    encoding: 'utf8',
    timeout: 4 * 60 * 1000,
    maxBuffer: 32 * 1024 * 1024,
    env: { ...process.env, FORCE_COLOR: '0' },
  });
  if (check.error) {
    log(projectDir, { ...base, result: 'pass-check-error' });
    process.exit(0);
  }
  if (check.status === 0) {
    log(projectDir, { ...base, result: 'pass-green' });
    process.exit(0);
  }

  // 3. אדום: הגנה מלולאה, מונה לכל חברת צוות בסשן.
  const key = `teammate-idle-${base.session}-${teammate}`.replace(/[^\w.-]/g, '_');
  const counter = path.join(tmpdir(), `${key}.count`);
  let count = 0;
  try {
    count = Number(readFileSync(counter, 'utf8')) || 0;
  } catch {
    count = 0;
  }
  if (count >= MAX_BLOCKS) {
    log(projectDir, { ...base, result: 'pass-loop-guard', attempt: count });
    process.exit(0);
  }
  writeFileSync(counter, String(count + 1));
  log(projectDir, { ...base, result: 'block', attempt: count + 1 });

  // 4. exit 2: ה-stderr מגיע לחברת הצוות, והיא ממשיכה לעבוד.
  process.stderr.write(
    `\`npm run check\` אדום. אסור לעבור ל-idle לפני שהוא ירוק (ניסיון ${count + 1}/${MAX_BLOCKS}).\n` +
      'תקני רק קבצים בנתיב שלך. קובץ של מישהי אחרת: שלחי לה הודעה. ' +
      'אסור --no-verify, skip או כיבוי חוק lint.\n\n' +
      `סוף הפלט:\n${tailOf(`${check.stdout ?? ''}\n${check.stderr ?? ''}`)}\n`,
  );
  process.exit(2);
} catch {
  process.exit(0);
}