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


## תרגיל 6: פיצ'ר אחד, שלוש חברות צוות

**הפיצ'ר:** title על התווית Large: "Files of at least 10 MB", מחושב מ-`LARGE_FILE_BYTES` (שעבר ל-`selectors.ts`, לפי תרגיל 2).

| קובץ | בעלים (תרגיל 5) | שינה |
|---|---|---|
| `src/lib/selectors.ts` | core-dev | core-dev ✅ |
| `src/lib/text.ts` | lead | lead ✅ |
| `src/ui/DetailsPanel.tsx` | ui-dev | ui-dev ✅ |
| `src/ui/LargeBadge.test.tsx` | qa-tester | qa-tester ✅ |

**לוח המשימות** (נתפס בזמן ריצה): #2 `blockedBy: ["1"]`, #3 חסומה על #1 ו-#2. סדר: #1 completed ← #2 completed ← הודעה מ-`team-lead` ל-qa-tester: "Go ahead with task #3".
שדות משימה: `id, subject, description, activeForm, status, owner, blocks, blockedBy`.

**תיבה** (נתפס לפני קריאה, משלים את תרגיל 3): הודעה מ-`qa-tester` מסוג `idle_notification` ("#3 חסומה, לא ערכתי"), והודעה מ-`team-lead`. שדות: `from, text, summary, timestamp, msg_id, type, read`.
- זו התשובה לתרגיל 2: הדוח ל-lead לא נשלח ב-`SendMessage`, המערכת יוצרת `idle_notification` כשחברת צוות עוברת ל-idle.

**זמן שהצוות חיכה לי:** 0. אין אישורים ואין שאלות. הממשקים נכתבו בתוך המשימות.
**`npm run check`:** ירוק. **בדפדפן:** עובד.


## תרגיל 9: לנווט אחת, לעצור אחת

**הריצה:** ui-dev (סמן על התווית) + qa-tester (שני סידורים בטסט). ה-lead ב-plan mode לפני ההקמה.

| חלק | מה קרה |
|---|---|
| שינוי כיוון ממני | ה-lead ביקש `cursor: pointer`. בחלון ההרשאה של ui-dev בחרתי No + "השתמשי ב-help". ui-dev כתבה `cursor: help` |
| עצירה | עצרתי את qa-tester (No ואז `x` בפאנל). המשימה נשארה פתוחה, בלי בעלים. ה-lead העביר אותה ל-`qa-tester-2` חדשה, שסיימה |
| סגירה | shutdown לפי שם. `teams/session-…` נשארת עד `/exit`. קבצי המשימות ב-`tasks/` **נמחקו** (גם של תרגיל 6) |
| מי אישר תוכניות | **ה-lead**, אוטומטית. אני אישרתי רק הרשאות |

- **6 חלונות הרשאה** (מצב default). בתרגיל 6 ב-Auto: 0.
- כותרת המשימה בלוח נשארה "pointer": הכותרת לא מתעדכנת, רק העבודה.
- חברת צוות שנעצרה לא חוזרת: השם `qa-tester` נשאר תפוס, והחדשה קיבלה `-2`.


## תרגיל 8: שער על "סיימתי"

**ה-hook:** `.claude/hooks/teammate-idle-gate.mjs` על `TeammateIdle` (בלי matcher). אדום ← `exit 2` + stderr לחברת הצוות. ירוק ← שקט. הגנה מלולאה: 3 חסימות לחברת צוות בסשן.

**הניסוי:** באג שתול ב-`sort.ts:25`, core-dev קיבלה משימה אחרת (JSDoc) ולא הריצה בדיקה בעצמה.

| זמן | תוצאה בלוג |
|---|---|
| 09:38:51 / 09:39:02 / 09:39:09 | `block` ×3, `teammate: core-dev` |
| 09:39:15 | `pass-loop-guard` |
| 09:43:54 | `pass-green` (אחרי שתיקנה) |

- **מה לא עבד:** היא קיבלה את ההודעה אבל לא תיקנה, כי בפרומפט נכתב "גם אתה לא מתקן", וה-lead סירב לאשר. הבאג גם היה שם לפני שהתחילה. לקח: hook אוכף, אבל לא גובר על הוראה סותרת בפרומפט.
- **שדות ש-`TeammateIdle` מקבל:** `session_id, transcript_path, cwd, agent_id, agent_type, teammate_name, team_name, permission_mode, hook_event_name`.
- גם ה-lead נחסם, על ידי `stop-gate` (Level 6). שני ה-hooks עבדו במקביל.


## תרגיל 7: התנגשות, בכוונה

על ענף זמני `tmp/l8-collide` (נמחק). שינוי אחד ב-`DetailsPanel.tsx:48`: dev-a מוסיפה `aria-label`, dev-b מזיזה את התווית לפני הגודל.

| ריצה | נתיבים | איך | תוצאה |
|---|---|---|---|
| 1 | ❌ | שתיהן `Edit` | שום דבר לא אבד: `Edit` מסרב לערוך קובץ שהשתנה מאז הקריאה |
| 2 | ❌ | dev-b קראה, `sleep 60`, כתבה את כל הקובץ ב-shell מהעותק הישן | **`aria-label` של dev-a נמחק.** שתיהן דיווחו "סיימתי" |
| 3 | ✅ ui-dev + core-dev | core-dev: 0 עריכות, שלחה ל-ui-dev את התיקון המדויק | שני השינויים נכנסו, רק ui-dev ערכה. `npm run check` ירוק, 248 |

- **לקח:** רשת הביטחון של `Edit` לא מספיקה. רק "בעלים אחת לכל קובץ" מונע דריסה תמיד.
- **שרשרת פיקוד:** ui-dev לא הזיזה לפי בקשה של core-dev, כי ה-lead אמר קודם "לא לשנות סדר". היא שאלה את ה-lead.


## תרגיל 10: כמה עלה הצוות

נמדד מהתמלילים ב-`~/.claude/projects/` (סקריפט שסוכם `usage` לכל סשן, lead + `subagents/`), לכל הסשנים של היום.

| | צוות (תרגיל 6) | לבד (`aria-label`, אותו מבנה: lib + ui + טסט) |
|---|---|---|
| חדשים | 150k | 37k |
| מהמטמון | 1,860k | 346k |
| נכתבו | 13k | 3k |
| `$` בשורת הסטטוס | ~$0.42–0.52 | $0.21 (29s) |

- **הצוות הצדיק את המחיר:** תרגיל 2. ויכוח של 3 הפיל את `text.ts`, שסוכנת אחת המליצה עליו בביטחון.
- **הצוות לא הצדיק:** תרגיל 4 (אותה תשובה, פי 2.4), ותרגיל 6 מול הריצה לבד (אותה איכות, פי 4 טוקנים).
- **לשאול את נתנאל:** הטוקנים גדלו פי 4–5 וה-`$` רק פי 2–2.5. רמז שה-`$` בשורת הסטטוס לא כולל את כל עלות חברות הצוות.
- בריצה לבד, Claude ערך קודם דרך Python ב-Bash, ו-`bash-write-check` (Level 6) תפס את זה. תיקן עם `Edit`.