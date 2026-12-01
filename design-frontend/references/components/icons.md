# Icons and microinteractions

Start with what changed and which object caused it. Choose a consistent icon family, optical size, and stroke weight. Pair unfamiliar symbols with visible text. Hide decorative glyphs from assistive technology and name icon-only controls by their action. Keep the control's hit area and focus ring stationary.

| Interaction | Motion cue | Completion or interruption |
| --- | --- | --- |
| Expand a group | Rotate its trailing chevron toward the panel | Reverse from the current angle on close |
| Change tab | Move the indicator from old label to new label | Retarget on rapid input and remeasure after resize |
| Bookmark | Fill the icon on selection | Expose pressed state and restore it on undo or failure |
| Copy | Swap copy glyph for a check after clipboard success | Announce “Copied”, restore glyph, keep focus |
| Move to next step | Nudge the arrow along the reading direction | Reverse on exit and mirror for RTL where appropriate |
| Long-running operation | Show a compact activity indicator beside status text | Stop at success, error, cancellation, or unmount |

For GSAP, start a small reversible timeline or tween from the current transform with overwrite enabled. As tuning defaults, try 100–180 ms for an icon and 180–280 ms for a panel. Shorten frequent actions. On touch, trigger feedback through press and state change. Under reduced motion, use instant icon, label, or fill changes.
