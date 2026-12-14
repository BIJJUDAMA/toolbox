# Toolbox decision pilot

Run `node evals/run.mjs` to export 12 prompts and the suite digest. This measures decisions on a fixed set of choices. Executable behavior has its own tests in `npm test`. Neither measure establishes an agent's overall coding success rate.

1. Save the exported JSON outside this repository. Run each prompt in a fresh session where the answer key is inaccessible. Use an isolated profile with agent defaults, then one with a pinned Toolbox revision, then pinned upstream skills for comparable tasks. Check for global skill discovery before labeling a baseline. Keep agent, model, effort, permissions and tool access fixed. Rotate condition order across repeats.
2. Use prompts unchanged for discovery trials. Record explicit invocation trials separately, naming the mapped skill from [cases.json](cases.json). Exclude the mapping and answers from the agent's input. Inspect the trace to establish activation when available. A correct choice alone cannot establish activation.
3. Record one JSON file per condition and repeat. Use this shape with all 12 answer rows, replace the illustrative values, and omit unavailable metrics. Record a failed session as `{"id":"commit","error":"timeout"}`. Keep raw traces and local paths outside the repository.

```json
{
  "suite": "digest from export",
  "agent": "host and CLI version",
  "model": "model snapshot",
  "settings": "effort, tools and permission profile",
  "condition": "toolbox-discovery",
  "revision": "skill commit or baseline identifier",
  "repeat": 1,
  "answers": [
    {"id":"commit","picks":[0,2],"tokens":320,"elapsedMs":4200,"costUsd":0.01}
  ]
}
```

Run `node evals/run.mjs baseline.json toolbox.json`. Each output line includes exact task passes, failed IDs, infrastructure errors, choice precision and recall, and totals for graded trials with complete telemetry. Any failures or infrastructure errors produce a nonzero exit. Compare the same task IDs and repeat numbers, report regressions and exclude unmatched runs from paired claims. Keep development examples separate from future holdouts. [OpenAI skill evaluations](https://developers.openai.com/blog/eval-skills) · [Anthropic agent evaluation guidance](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)
