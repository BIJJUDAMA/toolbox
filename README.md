# Toolbox

Skills for interface design, software development, security review, and session handoffs.

## Install with the Skills CLI

Run from your project root. The Skills CLI detects supported agents and lets you choose where to install.

```sh
npx skills add BIJJUDAMA/toolbox
```

For a global install, add `-g`. The destination depends on the agent you select.

```sh
npx skills add BIJJUDAMA/toolbox -g
```

### From a checkout

The local installer uses Node.js 20 or later. Select one or more skills by repeating `--skill` or omit it to install them all. Preview the plan before writing files.

```sh
node bin/install.mjs --global --list
node bin/install.mjs --skill lean --skill pr-review --dry-run
node bin/install.mjs --skill lean --skill pr-review
```

The default target is `.agents/skills` in the current working directory. Use `--global` for `~/.agents/skills` or `--dir PATH` for a specific directory (for example, `--dir ~/.gemini/skills` for Antigravity / Gemini CLI).

### Managed updates

The installer records each installed version and content fingerprint in `.toolbox.json` inside the destination. A normal install stops on a name conflict. Use `--update` to refresh managed skills or add missing ones. Repeat `--skill` to limit the selection.

```sh
node bin/install.mjs --global --update --dry-run
node bin/install.mjs --global --update
```

For folders installed before version tracking, add `--adopt` to both commands. Adoption requires an exact match with the v1.2.0 distribution after normalizing text line endings. Earlier releases share the same content for the skills they included. Toolbox refuses local edits, links and unknown folders in the selection. Use a separate `--dir` to compare a fresh copy with customizations.

One writer stages the full selection and backs up originals in the destination until the new manifest is in place. A failed replacement rolls back the selection. If the process was interrupted, run `node bin/install.mjs --global --recover` with the same destination option you originally used, then retry. Recovery preserves changed files for inspection if a rollback would overwrite them.

### Version-pinned installer

To install Toolbox v1.4.0 directly from the Git tag, run:

```sh
npx --yes --allow-git=root --package=git+https://github.com/BIJJUDAMA/toolbox.git#v1.4.0 -- bijjudama-agent-skills
```

Add `--global` to install it into `~/.agents/skills/`, or `--dir ~/.gemini/skills` for Antigravity / Gemini CLI.

```sh
npx --yes --allow-git=root --package=git+https://github.com/BIJJUDAMA/toolbox.git#v1.4.0 -- bijjudama-agent-skills --global
```

Requires Node.js 20 or later. Pass `--dir PATH` to choose a different skills directory. The installer stops if a skill folder with the same name already exists.

## Skills

| Skill | What it does |
| --- | --- |
| [Design Frontends](design-frontend/SKILL.md) | Design, build, and review adaptive interfaces with component recipes, visual styles, and motion guidance. |
| [Design Taste Frontend](design-taste-frontend/SKILL.md) | Build distinctive, anti-slop company and product websites with editorial layouts, motion, and browser checks. |
| [Design Backend](design-backend/SKILL.md) | Design API contracts, databases, scalable services, delivery pipelines, and production AI systems. |
| [Development Workflow](development-workflow/SKILL.md) | Trace unfamiliar code, debug regressions, coordinate parallel tasks, verify review evidence and follow requested pushes through CI. |
| [Apple Design](apple-design/SKILL.md) | Design and improve apps using Apple platform conventions and the official Human Interface Guidelines. |
| [Security Audit](security-audit/SKILL.md) | Scope a defensive source review, trace security controls, and report findings and coverage gaps. |
| [Lean](lean/SKILL.md) | Find the smallest complete change, review code quality, and track deliberate shortcuts. |
| [Handoff](handoff/SKILL.md) | Save a compact or full 17-section session handoff on demand or conditionally below 10% context. |
| [Antigravity Method](antigravity-method/SKILL.md) | Delegate scoped engineering tasks and verify results from the Google Antigravity CLI. Requires `agy`. |
| [PR Review](pr-review/SKILL.md) | Review pull requests against contracts, reproduce findings independently, and verify fixes with parallel reviewers. |
| [Playwright CLI](playwright-cli/SKILL.md) | Automate browser interactions, test web pages, and work with Playwright tests from the CLI. |
| [Fast Code Edits](fast-code-edits/SKILL.md) | Apply local, millisecond deterministic codemods and snippet merges without an LLM call. |
| [GitHub Automation](github-automation/SKILL.md) | Automate GitHub workflows for issues, pull requests, CI, and releases when explicitly requested. |
| [Graph Mincut](graph-mincut/SKILL.md) | Compute exact minimum cuts over code and knowledge graphs to find module boundaries and agent partitions. |
| [Injection Defense](injection-defense/SKILL.md) | Screen untrusted text for prompt injection, jailbreaks, and PII with Ruflo AIDefence before acting on it. |
| [LoRA Learning](lora-learning/SKILL.md) | Run on-device MicroLoRA adaptation, trajectories, and pattern learning from verified task outcomes. |
| [Memory Management](memory-management/SKILL.md) | Store patterns, search solutions, and perform semantic lookup via AgentDB with HNSW vector search. |
| [Performance Analysis](performance-analysis/SKILL.md) | Profile, benchmark, and optimize slow operations, regressions, and memory pressure. |
| [SPARC Methodology](sparc-methodology/SKILL.md) | Guide complex implementations through Specification, Pseudocode, Architecture, Refinement, and Completion. |
| [Sublinear Solver](sublinear-solver/SKILL.md) | Solve large sparse diagonally dominant linear systems and estimate solution entries with sublinear-time-solver. |
| [Swarm Orchestration](swarm-orchestration/SKILL.md) | Coordinate multi-agent swarms for complex, multi-file implementations and refactors. |
| [Vector Quantization](vector-quantization/SKILL.md) | Run semantic vector search and 1-bit RaBitQ quantization over Ruflo memory stores. |

## Combining skills

For a multi-step implementation, Development Workflow coordinates the work. Use the relevant design guide for each surface and Lean to keep the change focused. Apply Apple guidance to Apple surfaces. Security Audit can check a specific trust boundary or own a requested audit. PR Review owns the verdict for a pinned PR. Reuse a review only for matching scope, revision, base and independence. Antigravity provides optional authorized delegation. Handoff carries open decisions and verification evidence to the next session.

For example, adding authenticated document retrieval involves backend retrieval and authorization, tests for tenant boundaries and revoked access, then a review of the integrated candidate. A later PR review can reuse matching evidence and inspect the remaining integration and discussion history.

## Recommended MCP servers

These MCP servers pair with the skills above (for example, `ruflo` powers the Ruflo skills, `chrome-devtools` pairs with frontend/browser checks, and `context7` / `serena` / `exa` / `grep` support research and codebase navigation).

| MCP Server | What it is for | Transport / Requirement |
| --- | --- | --- |
| **context7** | Up-to-date library and framework documentation lookup | Remote HTTP (`https://mcp.context7.com/mcp`) |
| **serena** | Semantic code navigation, symbol search, and LSP-backed editing | Local stdio (`uvx` / Python `uv`) |
| **chrome-devtools** | Live browser inspection, console/network debugging, and DOM/performance checks | Local stdio (`npx` / Node.js 20+) |
| **exa** | Web search and technical research retrieval | Remote HTTP (`https://mcp.exa.ai/mcp`) |
| **grep** | Fast code search across public GitHub repositories | Remote HTTP (`https://mcp.grep.app`) |
| **ruflo** | Multi-agent orchestration, AgentDB vector memory, AIDefence, and Ruflo skill tools | Local stdio (`npx` / Node.js 20+) |

### Install in Codex CLI

```sh
codex mcp add context7 --url https://mcp.context7.com/mcp
codex mcp add exa --url https://mcp.exa.ai/mcp
codex mcp add grep --url https://mcp.grep.app
codex mcp add serena -- uvx --from git+https://github.com/oraios/serena serena start-mcp-server --context=codex --project-from-cwd
codex mcp add chrome-devtools -- npx -y chrome-devtools-mcp@latest --no-usage-statistics
codex mcp add ruflo -- npx -y ruflo@latest mcp start
```

Or add them directly to `~/.codex/config.toml`:

```toml
[mcp_servers.context7]
url = "https://mcp.context7.com/mcp"

[mcp_servers.exa]
url = "https://mcp.exa.ai/mcp"

[mcp_servers.grep]
url = "https://mcp.grep.app"

[mcp_servers.serena]
command = "uvx"
args = ["--from", "git+https://github.com/oraios/serena", "serena", "start-mcp-server", "--context=codex", "--project-from-cwd"]

[mcp_servers.chrome-devtools]
command = "npx"
args = ["-y", "chrome-devtools-mcp@latest", "--no-usage-statistics"]

[mcp_servers.ruflo]
command = "npx"
args = ["-y", "ruflo@latest", "mcp", "start"]
```

### Install in Antigravity CLI (`agy`)

```sh
agy mcp add context7 https://mcp.context7.com/mcp
agy mcp add exa https://mcp.exa.ai/mcp
agy mcp add grep https://mcp.grep.app
agy mcp add serena -- uvx --from git+https://github.com/oraios/serena serena start-mcp-server --project-from-cwd
agy mcp add chrome-devtools -- npx -y chrome-devtools-mcp@latest --no-usage-statistics
agy mcp add ruflo -- npx -y ruflo@latest mcp start
```

Or add them directly to `~/.gemini/config/mcp_config.json` (or `.agents/mcp_config.json` for a workspace; use `serverUrl` instead of `url` if an older Antigravity IDE build requires it):

```json
{
  "mcpServers": {
    "context7": {
      "url": "https://mcp.context7.com/mcp"
    },
    "exa": {
      "url": "https://mcp.exa.ai/mcp"
    },
    "grep": {
      "url": "https://mcp.grep.app"
    },
    "serena": {
      "command": "uvx",
      "args": ["--from", "git+https://github.com/oraios/serena", "serena", "start-mcp-server", "--project-from-cwd"]
    },
    "chrome-devtools": {
      "command": "npx",
      "args": ["-y", "chrome-devtools-mcp@latest", "--no-usage-statistics"]
    },
    "ruflo": {
      "command": "npx",
      "args": ["-y", "ruflo@latest", "mcp", "start"]
    }
  }
}
```

## Examples and verification

- Run the [tenant export example](examples/export/README.md) to follow duplicate submissions, an interrupted worker and revoked access.
- Try the [import queue](examples/frontend/README.md) with keyboard or touch and compare the screenshots.
- Use the [workflow ledger](development-workflow/references/run-subagent-workflow/ledger.md) to check dependencies, outstanding reviews and the final revision.
- Export the [decision pilot](evals/README.md) to compare agent responses across 12 tasks.

From a checkout, run `npm ci`, `npm run validate` and `npm test`. The installer itself uses Node's standard library. Tests exercise the packaged CLI, interrupted upgrades, standalone skill references, workflow helpers and examples. Windows helper tests use Git Bash. The frontend browser check runs separately.

Edit shared Apple material in `apple-design`, run `npm run sync:apple` and commit both copies. The frontend bundle includes a standalone review with relative links. Validation checks for drift and follows the [Agent Skills specification](https://agentskills.io/specification) for required metadata. Handoff also keeps host-specific explicit invocation settings.

## Credits

- Development Workflow adapts material from Jesse Vincent and contributors. [obra/superpowers](https://github.com/obra/superpowers)
- Apple Design and the Apple guidance in Design Frontends adapt Peilin Wu's original skill. [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill)
- Security Audit adapts Cloudflare's security audit skill for defensive source review. [Cloudflare Security Audit Skill](https://github.com/cloudflare/security-audit-skill)
- Lean adapts Dietrich Gebert's Ponytail skill and its Markdown companion guides. [Ponytail](https://github.com/DietrichGebert/ponytail)
- Design Backend synthesizes architecture and delivery practices from [Addy Osmani’s Agent Skills](https://github.com/addyosmani/agent-skills), [Om Bharatiya’s AI System Design Guide](https://github.com/ombharatiya/ai-system-design-guide), and [Delivery Loop](https://github.com/jgamaraalv/delivery-loop).
- Fast Code Edits, GitHub Automation, Graph Mincut, Injection Defense, LoRA Learning, Memory Management, Performance Analysis, SPARC Methodology, Sublinear Solver, Swarm Orchestration, and Vector Quantization come from Ruflo. [ruvnet/ruflo](https://github.com/ruvnet/ruflo)
- Design Taste Frontend comes from TasteSkill (`tasteskill 2.5.1`). [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill)
- Playwright CLI comes from Microsoft's Playwright CLI skill. [microsoft/playwright-cli](https://github.com/microsoft/playwright-cli)
- The published skills link to Apple's Human Interface Guidelines. The original Apple documentation belongs to Apple Inc. [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)

Upstream MIT notices are included with each adapted skill.
