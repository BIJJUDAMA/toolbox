# Adaptive devices and input

Size the interface from available window space and content. Test compact touch, tablet split view, resizable desktop, and large text. Preserve the selected item, draft, and back path as a two-pane view collapses. Respect safe areas, display hinges, system bars, keyboards, and orientation. Let short windows scroll. On large screens constrain reading width and use additional panes when they help the task. [Android adaptive layouts](https://developer.android.com/develop/ui/compose/layouts/adaptive)

| Surface | Implementation and verification |
| --- | --- |
| Browser, PWA, embedded web view | Semantic HTML, keyboard and pointer paths, touch alternatives, zoom and responsive text. Follow the [motion guide](motion.md) for CSS feedback, GSAP choreography and ScrollTrigger scenes. |
| iOS, iPadOS, macOS | Use SwiftUI, UIKit, or AppKit components and native animations. Test VoiceOver, text sizing, Reduce Motion, keyboard shortcuts and window behavior where relevant. Consult the [bundled platform review](apple/review.md). |
| Android | Use Compose or the existing view system. Test system back, TalkBack, font scaling, fold posture, and window resizing. Use native transitions and accessibility settings. |
| Flutter or React Native | Use the framework's semantics, gestures and animations. Verify both host platforms, text scaling, interruptions, and restoration. [Flutter adaptive UI](https://docs.flutter.dev/ui/adaptive-responsive) and [React Native accessibility](https://reactnative.dev/docs/accessibility) |
| Electron or Tauri | Apply web rules to the document and native conventions to menus, shortcuts, title bar, window sizing, and focus restoration. |
| TV, wearable, or spatial interface | Identify the actual input model and platform guidance. Test directional focus and distance legibility for TV, glanceable actions for watches, and target acquisition and comfort for spatial input before claiming support. |
