# Accordions and optional detail

Fold content that only some readers need: technical specifications, advanced configuration, or answers to individual questions. Keep required steps, error messages, costs, and the information needed to choose an action in view. If most people must open every panel, use visible sections with headings.

Write a summary that predicts the contents, such as “File formats and size limits”. Prefer native details/summary for simple web disclosures. For a custom accordion use a heading containing a button, aria-expanded, and aria-controls targeting a unique panel ID. Enter and Space toggle it. Remove collapsed descendants from the focus order. Return focus to the trigger if collapsing a panel containing focus. [WAI accordion pattern](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/)

Rotate the chevron around its center as the panel expands. For animated close, prevent focus entering the closing region and hide it at completion. Reverse the active timeline on rapid toggles. In reduced motion, update the final state immediately. Refresh affected scroll measurements after the layout settles.
