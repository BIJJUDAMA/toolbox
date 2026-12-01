# Web motion and materials

## Choose a behavior

Use motion for feedback, spatial continuity, state transitions, or storytelling. On the web, use [GSAP and ScrollTrigger](gsap.md) for choreography and a velocity-aware primitive for direct manipulation. On native platforms, use the host framework's animation system. Assign each animated property one owner.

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
