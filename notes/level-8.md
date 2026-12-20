# Level 8: צוותי סוכנים, ראיות

## תרגיל 2: ויכוח של שלוש סוקרות

**השאלה:** איפה `LARGE_FILE_BYTES` צריך לגור?
**הצוות:** `text-advocate` · `selectors-advocate` · `limits-advocate`, כולן `rules-reviewer` (קריאה בלבד).

**הפסק:** `selectors.ts` עם `export`. `limits.ts` רק אם יופיע סף שני.
- `text.ts` נפלה פה אחד: הקובץ הוא מחרוזות UI, והקבוע הוא מספר.
- `limits-advocate` הודתה שעם צרכן אחד, `selectors.ts` מינימלי וזול יותר.
- ממצא: `LargeBadge.test.tsx:22` כותב `10_000_000` ישירות, ועוד שני ערכים נגזרים.
- לא נבדק: קבועים דומים ב-`fileKinds.ts`, והסף ב-PRD.

**הוכחה להודעות בין חברות צוות** (`grep '"to":'` בתמלילים):

| שלחה | ל- |
|---|---|
| `limits-advocate` | `selectors-advocate`, `text-advocate` |
| `selectors-advocate` | `limits-advocate`, `text-advocate` |
| `text-advocate` | `limits-advocate`, `selectors-advocate` |

**`git status --short` אחרי:** ריק. **מחיר:** $0.90.
**לעומת סוכנת אחת (תרגיל 1):** היא אמרה `text.ts`. הוויכוח הפיל את זה.


## תרגיל 3: מה יש בדיסק

**שם הצוות:** `session-` + תחילת מזהה הסשן. אחד לכל סשן, לא בוחרים אותו.

| תיקייה | מה יש בה | שורדת את הסשן? |
|---|---|---|
| `~/.claude/teams/session-…/inboxes/` | JSON אחד לכל סוכן, כולל `team-lead.json` | ❌ |
| `~/.claude/tasks/session-…/` | לוח המשימות (ריק בוויכוח) | ✅ |
| `~/.claude/projects/<פרויקט>/<סשן>/subagents/agent-a<שם>-….jsonl` | התמליל של כל חברת צוות | ✅ |

- התיבות היו `[]` אחרי הריצה: מתרוקנות כשקוראים. **להסתכל בזמן ריצה.**
- אין `"to":"team-lead"`: הדוח הסופי מגיע ל-Lead אוטומטית כשחברת הצוות עוברת ל-idle.
- ⏳ עוד חסר: הודעה אמיתית בתיבה + משימה מהלוח (לתפוס בתרגיל 6).

## תרגיל 4: Subagent או teammate?

**שאלה:** האם ב-`fileKinds.ts` יש קבועים דומים ל-`LARGE_FILE_BYTES`? **קובץ סוכן:** `rules-reviewer` בשתי הריצות, בלי שינוי.

| | Subagent (צוותים = 0) | צוות של שתיים |
|---|---|---|
| תשובה | לא. `PREVIEWS` ב-`:8` | לא. `PREVIEWS` ב-`:8-16` + `dot > 0` ב-`:21` |
| זמן סוכנים | 6s | ~8s כל אחת |
| מחיר | $0.22 | $0.53 |

- **מה הצוות מצא יותר:** רק `fileKinds.ts:21`, שלא משנה את התשובה. לשאלה של "רק תוצאה", הצוות עלה פי 2.4 בלי ערך.
- **ה-Lead טעה:** טען ש-`rules-reviewer` לא יכולה `SendMessage`. ב-`meta.json` מתרגיל 2: `taskKind: in_process_teammate`, `spawnedAgentType: rules-reviewer`, והן שלחו הודעות. חברת צוות מקבלת את כלי ההודעות בנוסף לכלים בקובץ.
- **טוקנים בהתחלה:** `rules-reviewer` כחברת צוות ~28k, סוכן בלי סוג (תרגיל 1) ~52k.