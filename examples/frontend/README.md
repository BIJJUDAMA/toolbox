# Import queue

Open [index.html](index.html) locally. Rename the duplicate recording, import it and undo. Try an existing name, switch themes while the error is visible and complete the flow by keyboard. The sample library lives in memory.

| Browser defaults with `?before` | Styled queue |
| --- | --- |
| ![Unstyled form](before.png) | ![Styled recovery flow](after.png) |

Both captures use the same markup, data and behavior at 390 × 940 CSS pixels. The [browser check](check.mjs) also exercises touch, 200% text, reduced motion and overflow at 320 pixels. Install Playwright locally to reproduce the Chromium run from the repository root.

```sh
npm install --no-save --package-lock=false playwright@1.66.0
npx playwright install chromium
node examples/frontend/check.mjs --capture
```

Omit `--capture` to check behavior without rewriting the screenshots. Review focus visibility and error announcements on target devices as well.
