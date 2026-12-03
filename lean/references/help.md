# Lean Help

Display this reference card when invoked. One-shot, do NOT change mode,
write flag files, or persist anything.

## Levels

| Level | Trigger | What change |
|-------|---------|-------------|
| **Lite** | `lean lite` | Build what was asked, name the smaller option in one line. |
| **Full** | `lean` | The smallest complete change, a check where the logic needs one, and a reply that names what was skipped and any risk. Default. |
| **Ultra** | `lean ultra` | Also questions the request and pushes back before building. |

Level sticks until changed or session end.

## Skills

| Skill | Trigger | What it does |
|-------|---------|--------------|
| **lean** | `lean` | Lazy mode itself: least new code, clear replies that name skipped work and risks. |
| **lean-review** | `lean review` | Quality review of a diff: bugs, security, load, missing tests, speed, what to cut. Each finding says what goes wrong and how to fix it. |
| **lean-audit** | `lean audit` | The same quality review for the whole repo, ranked. |
| **lean-debt** | `lean debt` | Harvest `shortcut:` comments into a tracked ledger. |
| **lean-gain** | `lean gain` | Measured-impact scoreboard: less code, less cost, more speed. |
| **lean-help** | `lean help` | This card. |

Invoke Lean and name the level or companion task using your agent's skill interface. Only the core skill changes the session level.

## Deactivate

Say "stop lean" or "normal mode". Resume anytime with `lean`.
`lean off` also works.
