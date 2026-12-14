---
name: apple-design
description: Design, improve, or review app interfaces using Apple's Human Interface Guidelines and product-specific design judgment. Use for navigation, accessibility, interaction, visual design, and Apple-specific surfaces. Apply native conventions in SwiftUI, UIKit, and AppKit, and translate them for Flutter, React Native, Electron, and Tauri.
---

# Apple Design

Review the interface against its most important user task, the conventions of its target platform, and its own design intent. Preserve familiar behavior in navigation and controls. Look for places where typography, imagery, copy, or a signature interaction can express the product's identity.

## Establish the scope

- Identify the task, platform, framework, input methods, and supported layouts from the supplied artifacts. State assumptions that affect a finding.
- Apply Apple conventions to the Apple surface under review. For a shared component, separate host concerns such as back gestures and window controls from behavior shared across platforms.
- For a screenshot or mockup, report visible issues and label behavior that still needs checking. For source code, trace the relevant screen, shared components, themes, and state changes. Cite file and line locations. When a build is available, verify the flow in the running app.
- For a narrowly scoped request, inspect the affected component and its immediate context. For a full review, follow an important flow from entry through success, failure, and recovery.

## Load relevant references

- Use the [HIG index](references/hig-lookup.md) to locate official guideline pages by topic. Read only the pages relevant to the task. The [Apple reference map](references/apple-guidance.md) links to current sources for common review areas.
- For Flutter, React Native, Electron, or Tauri, use the [cross-platform guide](references/cross-platform.md) to translate Apple conventions into the project's framework.
- For source reviews involving Apple Pay, Liquid Glass, or adaptive layouts, use the relevant checks in the [code audit guide](references/code-audit.md). Confirm what the code actually renders before reporting a finding.
- For Liquid Glass reviews, consult the [Liquid Glass guide](references/hig/liquid-glass.md) for material, legibility, and framework-specific checks.

Check the current Apple source before citing a requirement or specific threshold. Verify the target OS or SDK for release-gated features. Identify design judgment and unverified behavior explicitly.

## Review what affects the task

- **Accessibility.** Check contrast against the actual background, text scaling, touch target size, accessible names and states, reading and focus order, and alternatives to gestures or color cues. Check keyboard operation on desktop and reduced motion or transparency where applicable.
- **Navigation and layout.** Make the current location and next action obvious. Check back and dismissal behavior, contextual actions, safe areas, and reflow at supported window sizes. Confirm that resizing or changing layout preserves access to the task and relevant state.
- **Interactions and states.** Check that controls acknowledge input and that loading, empty, error, success, and cancellation states let people continue or recover. Review destructive actions for appropriate confirmation or undo.
- **Visual design and copy.** Check hierarchy, alignment, type, spacing, and semantic color across relevant appearances. Keep labels specific to the task. Identify what gives the product its character and where decoration obscures structure or actions.

### Check Dynamic Type on iOS and iPadOS

Open a dense row or form in a compact window. In the running app, use the system setting or [Xcode's Dynamic Type override](https://developer.apple.com/videos/play/wwdc2024/10074/) to move from the default size to the largest accessibility size. Try a long localized label and trigger an error. Verify that the label, value, error, and recovery action remain readable and reachable. If a row clips, let it grow and stack the value below the label. Repeat the task and record the window and text size that exposed the problem. See Apple's [Larger Text testing guidance](https://developer.apple.com/help/app-store-connect/manage-app-accessibility/larger-text-evaluation-criteria).

## Deliver the requested outcome

For a review, lead with the findings that most affect task completion. For each, name the location, observed behavior, user impact, and a concrete fix in the project's framework. Link the Apple page and relevant heading for claims grounded in its guidance. Mention strengths worth preserving when they inform the next iteration.

For an improvement, follow the requested scope and use the project's existing components and tokens where they fit. Fix blockers before polishing the visual treatment. Choose brand details from the product's content and audience. Check the affected states and layouts after implementation and report any important checks that remain unverified.
