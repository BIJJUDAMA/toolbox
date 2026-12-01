# Toolbox

Three skills for designing interfaces and shipping software changes.

## Install with the Skills CLI

Run from your project root. The Skills CLI detects supported agents and lets you choose where to install.

```sh
npx skills add BIJJUDAMA/toolbox
```

For a global install, add `-g`. The destination depends on the agent you select.

```sh
npx skills add BIJJUDAMA/toolbox -g
```

### Version-pinned installer

To install Toolbox v1.0.0 directly from the Git tag, run:

```sh
npx --yes --allow-git=root --package=git+https://github.com/BIJJUDAMA/toolbox.git#v1.0.0 -- bijjudama-agent-skills
```

Add `--global` to install it into `~/.agents/skills/`.

```sh
npx --yes --allow-git=root --package=git+https://github.com/BIJJUDAMA/toolbox.git#v1.0.0 -- bijjudama-agent-skills --global
```

Requires Node.js 20 or later. Pass `--dir PATH` to choose a different skills directory. The installer stops if a skill folder with the same name already exists.

## Skills

| Skill | What it does |
| --- | --- |
| [Design Frontends](design-frontend/SKILL.md) | Design, build, and review adaptive interfaces with component recipes, visual styles, and motion guidance. |
| [Development Workflow](development-workflow/SKILL.md) | Plan parallel tasks, test during implementation, review changes independently, and verify integrated behavior. |
| [Apple Design](apple-design/SKILL.md) | Design and improve apps using Apple platform conventions and the official Human Interface Guidelines. |

## Credits

- Development Workflow adapts material from Jesse Vincent and contributors. [obra/superpowers](https://github.com/obra/superpowers)
- Apple Design and the Apple guidance in Design Frontends adapt Peilin Wu's original skill. [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill)
- The published skills link to Apple's Human Interface Guidelines. The original Apple documentation belongs to Apple Inc. [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)

The upstream MIT notices are included in [LICENSE](LICENSE).
