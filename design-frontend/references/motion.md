# Web motion and materials

## Choose a behavior

Use motion for feedback, spatial continuity, state transitions, or storytelling. Reuse the current stack and assign each animated property one owner. A CSS transition can handle a pressed icon or focus treatment. Choose [GSAP and ScrollTrigger](gsap.md) for coordinated timelines and scroll scenes, a velocity-aware primitive for direct manipulation, and the host framework's animation system for native screens.

## Pointer, touch, and scroll

- Keep actions visible and operable by tap and keyboard. Gate decorative hover effects with [`@media (hover: hover)`](https://www.w3.org/TR/mediaqueries-4/#hover). A wide screen may still use touch. Keep the hit area fixed and change the inner glyph on press.
- If hover opens extra content, expose it on focus and provide a tap path. Let the pointer enter the content, keep it open while in use, and let people dismiss an obscuring overlay with Escape. See [Content on Hover or Focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html).
- Start with a complete, scrollable layout. Enable nonessential travel, parallax, and pinning only when [motion preferences](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) and available space allow. Test a short landscape window, a quick flick followed by reversal, and a preference change mid-scene. The next action must stay reachable.

## Gesture handoff

1. Give press feedback immediately and commit on release so users can cancel.
2. For a custom drag, keep the grab offset and track the pointer directly once intent is clear. Capture the pointer when appropriate and handle cancellation and release. Preserve native scrolling on axes the component does not own.
3. On release, estimate velocity from recent samples. For snap gestures, project an endpoint, choose a valid target, and pass the release velocity into the spring using the units the API expects.
4. On re-grab or reversal, continue from the current on-screen position and carry velocity through where appropriate. Keep the interface actionable during transitions.

For decelerating snap interactions, an exponential projection can estimate travel in pixels using `(velocityPxPerSecond / 1000) * rate / (1 - rate)`. A rate around `0.998` is a tuning starting point. For optional edge resistance, compress the magnitude of overshoot using `(overshoot * size * 0.55) / (size + overshoot * 0.55)` and restore its sign. Use accessible buttons or keyboard controls for any essential gesture action.

Start with a critically damped spring for direct repositioning. Introduce overshoot only when it communicates momentum. Keep entry and exit paths consistent with the source or trigger.

### Tuning a snap gesture

Start at roughly 0.3 to 0.4 seconds of response when the spring API exposes a response setting. Tune based on travel distance, device input, and how quickly the user can redirect it.

```text
projectedPosition = currentPosition + projectedTravel
target = nearestAllowedSnapPoint(projectedPosition)
distance = target - currentPosition
```

Pass the measured pixels per second to APIs that accept absolute velocity. When an API expects velocity normalized to the remaining travel, divide release velocity by `distance` if it is nonzero. Handle a zero-distance release according to the animation API, such as settling immediately. Try a slow release, a quick flick in either direction, and a reversal midway through the spring.

## Rendering and preference checks

- Prefer transform and opacity on continuous paths. Keep frame data out of component re-renders where practical, and release listeners, timers, and animation instances on teardown.
- Use scroll choreography only when it helps the task or story. Preserve native scroll and content access at narrow widths and with reduced motion.
- Use translucency where floating chrome overlaps content and still reads against changing backgrounds. Provide an opaque fallback and respect reduced transparency where supported. Use scrims when a modal interaction blocks the background.
- Provide equivalent feedback with lower-motion transitions, opacity, or state changes under reduced motion. Ensure visual feedback stands on its own if audio or haptics are available.
