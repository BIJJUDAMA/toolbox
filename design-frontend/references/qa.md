# Web QA

Run the checks that apply to the changed flows. Inspect a rendered build and exercise behavior where available.

| Area | Check |
| --- | --- |
| Brief and visual hierarchy | The product and primary action are clear. Palette, type, iconography, spacing, and imagery support the brief. |
| Responsive layout | Inspect wide and narrow views, text scaling, overflow, navigation, mobile browser chrome, and any columns or sticky elements. For [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), try a 320 CSS pixel width. Confine necessary two-dimensional scrolling to the content that requires it. |
| Appearance | Switch supported themes with a menu or error open. Check text, focus, icons, overlays, and browser controls against the actual surface. Match [`color-scheme`](https://www.w3.org/TR/css-color-adjust-1/#color-scheme-prop) to the active theme. |
| Interaction states | Exercise focus, activation, loading, empty, success, error, disabled, and recovery states where reachable. Check that forms keep their labels and provide actionable feedback. |
| Motion and performance | Try reversing transitions and interrupting gestures. Check animation cleanup, scroll behavior, and avoidable layout or render work during continuous motion. |
| Content and assets | Read visible copy, check labels and links, verify that any metrics or testimonials are grounded, and confirm intended fonts and images load. |

Run the project's existing build or relevant checks. Record which screens, sizes, or interactions you could verify and any significant gaps.

## Measure a changed interaction

Record the same input and content before and after a change, using the same browser, viewport, device and throttling. In a [browser performance trace](https://developer.chrome.com/docs/devtools/performance/reference/), inspect the Interactions track for input, processing, and presentation delays on a click, tap, or key press. For scroll or animation, inspect dropped frames, repeated layout, and large paints. Isolate an expensive effect, change it, and repeat the trace. Report the observed timing or frame count and test conditions. A local run cannot establish field [Interaction to Next Paint](https://web.dev/articles/inp).

## Accessibility checks

Complete the main task by keyboard. Inspect accessible names, roles and states, visible focus, and focus restoration after dismissing a panel. Check control bounds and text contrast against the actual surface. Repeat with enlarged text, reduced motion, and applicable color or transparency preferences. Selection, progress, and errors should remain understandable when shadows, texture, or animation disappear.

Repeat the task by touch without hovering. Check that the first tap activates the intended control, that swiping across it still scrolls, and that the on-screen keyboard leaves the next action reachable. Verify [status announcements](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) with assistive technology when available. Record which checks used emulation.

Walk the primary journey using headings and control labels alone. Verify that optional panels disclose secondary information and open on relevant validation errors. Try long menu labels, fast repeated toggles, keyboard-only disclosure, and focus on the last footer link. Inspect nested corners at actual border and padding values. Test deep links, backward scroll, remount, JS unavailable, and changing reduced-motion preferences while a GSAP scene is active. For native builds exercise the equivalent screen transition, back gesture, resize, and assistive input on the target platform.
