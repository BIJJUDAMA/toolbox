---
name: design-frontend
description: Design, build, review, and improve frontends for web, native mobile, tablet, and desktop. Use for product sites, portfolios, commerce, dashboards, app flows, and UI reviews. Covers task hierarchy, adaptive components, light and dark themes, Apple platform conventions, GSAP ScrollTrigger, CSS and native motion, and accessible microinteractions.
---

# Design Frontends

Use the product, audience, and primary task to choose a visual direction. Inspect the existing stack, components, tokens, and brand before deciding what to change. For a redesign, preserve established terminology, navigation, and flows unless the brief changes them.

## Choose what to load

Map the user's order of operations before arranging the screen. Identify the entry state, prerequisites, decision, primary action, and recovery path. Use that order for headings, reading order, focus order, and visual emphasis. Keep the next required decision visible. Fold occasional detail into a labeled disclosure.

| Surface | Reference |
| --- | --- |
| Header, menus, tabs, rail, sidebar | [Navigation](references/components/navigation.md) |
| Opening viewport, product demonstration | [Hero](references/components/hero.md) |
| Primary action and pending or completed states | [Calls to action](references/components/actions.md) |
| Grouping, spacing, nested radii | [Cards](references/components/cards.md) |
| Optional detail, advanced settings, FAQ | [Accordions](references/components/accordions.md) |
| Editorial sections, lists, comparisons, dashboards | [Content and data views](references/components/sections.md) |
| Input, validation, review and confirmation | [Forms](references/components/forms.md) |
| Sliders, dials, and precise value entry | [Range controls](references/components/forms.md#range-controls) |
| Support, utility links, end of page | [Footer](references/components/footer.md) |
| Press, selection, directional and status feedback | [Icons and microinteractions](references/components/icons.md) |
| Keyboard, focus, control names, motion and contrast preferences | [Accessibility checks](references/qa.md#accessibility-checks) |

For each interaction, name the trigger, feedback, interruption path, and reduced-motion state. Follow the project's existing motion system. Use CSS for simple web feedback, [GSAP timelines and ScrollTrigger](references/gsap.md) for expressive sequences and scroll scenes, and platform animation and gesture APIs on native surfaces. Use [device and input guidance](references/devices.md) for adaptive layouts.

## Choose a visual style

When the brief names a style, load its guide directly. Otherwise use the visual cue below to select a direction. A portfolio, dashboard, or native app can use any of these styles.

| Visual cue | Style guide |
| --- | --- |
| Warm paper, quiet hierarchy, flat surfaces | [Minimalist editorial](references/styles/minimalist.md) |
| Blueprint grids, mechanical typography, terminal displays | [Industrial brutalist](references/styles/brutalist.md) |
| Bright flat fills, heavy outlines, hard offset shadows | [Neubrutalism](references/styles/neubrutalism.md) |
| Raised and pressed shapes molded from the canvas | [Neumorphism / soft UI](references/styles/neumorphism.md) |
| Translucent controls floating over visible content | [Glassmorphism](references/styles/glassmorphism.md) |
| Familiar physical instruments, materials, and controls | [Skeuomorphism](references/styles/skeuomorphism.md) |
| Inflated forms, soft tinted edges, sculpted highlights | [Claymorphism](references/styles/claymorphism.md) |
| Asymmetric grids, disciplined typography, graphic photography | [Swiss International Style](references/styles/swiss.md) |

- When the brief has no matching style, derive the visual direction from the product. Load a preset only when it fits. A selected preset guides palette, typography, geometry, and texture. The brief, existing design system, and accessibility needs govern the implementation.
- For drag, flick, interruptible transitions, scroll choreography, or translucent interaction layers, use [Motion and materials](references/motion.md).
- Before shipping a web build or redesign, use the relevant checks in [Web QA](references/qa.md).
- For Apple platform screens, mockups, code audits, or a requested HIG review, use the bundled [Apple review workflow](references/apple/review.md). Look up specific controls in the local [HIG index](references/apple/hig-lookup.md). Use the [code audit](references/apple/code-audit.md) for Apple Pay, Liquid Glass, or adaptive layout checks. Cite the observed location, user impact, and concrete fix. Verify current guidance before citing a platform requirement.

## Plan and build

- Choose a compact set of color, type, spacing, and shape roles. Set the density and motion to suit the task. Give the work a recognizable product-specific detail when the brief warrants it.
- Map surfaces, text, accents, focus, and status colors to the project's theme tokens. Check the same task in each supported appearance, including menus, native controls, icons, and errors. Preserve explicit theme choices when the system appearance changes.
- Make the main action and information hierarchy clear. For marketing pages, let the opening viewport establish the product and primary action. Use grids, borders, and cards where they communicate relationships. Plan narrow layouts explicitly.
- Use the project's framework and component system. Keep client-side motion scoped to its owning screen or component. Check dependencies before importing them.
- Use real product imagery, a working preview, approved assets, or clearly labeled sample content. Write labels that describe the action. Keep usage claims, social proof, and metrics tied to evidence.
- Implement keyboard access, visible focus, semantic controls, readable contrast, and text scaling. Cover the states the task can reach, including loading, empty, validation, failure, and recovery. Offer low-motion feedback when animations would otherwise convey state.

Inspect the rendered result at relevant widths and input modes. Exercise the primary flow and its recovery states. Report any significant checks you could not run.
