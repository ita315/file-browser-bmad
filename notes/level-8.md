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