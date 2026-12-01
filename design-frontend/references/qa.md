# Web QA

Run the checks that apply to the changed flows. Inspect a rendered build and exercise behavior where available.

| Area | Check |
| --- | --- |
| Brief and visual hierarchy | The product and primary action are clear. Palette, type, iconography, spacing, and imagery support the brief. |
| Responsive layout | Inspect wide and narrow views, text scaling, overflow, navigation, mobile browser chrome, and any columns or sticky elements. |
| Interaction states | Exercise focus, activation, loading, empty, success, error, disabled, and recovery states where reachable. Check that forms keep their labels and provide actionable feedback. |
| Motion and performance | Try reversing transitions and interrupting gestures. Check animation cleanup, scroll behavior, and avoidable layout or render work during continuous motion. |
| Content and assets | Read visible copy, check labels and links, verify that any metrics or testimonials are grounded, and confirm intended fonts and images load. |

Run the project's existing build or relevant checks. Record which screens, sizes, or interactions you could verify and any significant gaps.

## Accessibility checks

Complete the main task by keyboard. Inspect accessible names, roles and states, visible focus, and focus restoration after dismissing a panel. Check control bounds and text contrast against the actual surface. Repeat with enlarged text, reduced motion, and applicable color or transparency preferences. Selection, progress, and errors should remain understandable when shadows, texture, or animation disappear.

Walk the primary journey using headings and control labels alone. Verify that optional panels disclose secondary information and open on relevant validation errors. Try long menu labels, fast repeated toggles, keyboard-only disclosure, and focus on the last footer link. Inspect nested corners at actual border and padding values. Test deep links, backward scroll, remount, JS unavailable, and changing reduced-motion preferences while a GSAP scene is active. For native builds exercise the equivalent screen transition, back gesture, resize, and assistive input on the target platform.
