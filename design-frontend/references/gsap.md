# GSAP choreography on the web

Use GSAP timelines when several elements share a playhead. Register [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) for scroll-driven scenes. If the project already handles the sequence, extend that implementation. Keep native scrolling, anchors, keyboard navigation, and back/forward restoration. Render meaningful HTML and usable controls before animation initializes. Initialize client-side after mounting. In React scope setup and teardown to the component lifecycle.

## Choose a scene by content

| Content | Enter or advance | Leave or reverse |
| --- | --- | --- |
| Product cutaway | Scrub layers apart as explanatory text passes | Reassemble naturally on backward scroll |
| Editorial sequence | Unmask an illustration along its reading axis | Reverse the mask when retracing the chapter |
| Comparison | Move a boundary between two aligned images | Restore the first image on reverse, with both labeled states available |
| Gallery | Bring the current image into the foreground | Crossfade to the adjacent item, keeping captions stable |
| Navigation or accordion | Play a timeline from its trigger and update expanded state | Reverse from the current playhead, restore focus as appropriate |
| Dashboard | Animate the selected indicator or changed row after input | Settle to the new position, keep values readable |

Use scrub for continuous relationships and toggle actions for discrete entrances. Use a stable wrapper as trigger and animate its children. Pin only when the available viewport can show the content and exit path. On narrow or short screens use the natural reading sequence. Inspect fast forward scrolling, backscroll, deep links, and route remounts.

## Reversible decorative reveal

The animated element is a decorative rule beneath the image. Give it a block size of 2px and a background color. Render it at full width in static CSS so the layout works before enhancement and under reduced motion. Keep headings, controls, and informative imagery outside the rule. Initialize each scene with its own section element.

```js
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function mountReveal(section) {
  const media = gsap.matchMedia();
  const rule = section.querySelector("[data-reveal-rule]");
  if (!rule) return () => {};

  media.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.fromTo(rule, { scaleX: 0, transformOrigin: "left center" }, {
      scaleX: 1,
      duration: 0.45,
      ease: "power2.out",
      scrollTrigger: {
        trigger: section,
        start: "top 85%",
        end: "bottom top",
        toggleActions: "play none none reverse"
      }
    });
  });
  return () => media.revert();
}
```

Give the decorative rule `pointer-events: none` and hide it from assistive technology. This discrete reveal reverses when scrolling backward past its start. For continuous backscroll use a single timeline with scrub and calibrated start/end positions.

## Check the lifecycle

- Invoke the returned cleanup on unmount. [GSAP matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/) reverts the animations and triggers created in its callback when the query stops matching. For pinned scenes include the minimum usable width and height in the query. Verify that shrinking the viewport or switching on reduced motion releases the pin and removes its spacer.
- If late content changes measured bounds, call [`ScrollTrigger.refresh()`](https://gsap.com/docs/v3/Plugins/ScrollTrigger/static.refresh()/) once after layout settles. Remount the route and check for duplicate triggers. Keep transforms and opacity on small, bounded layers and [profile complex masks](qa.md#measure-a-changed-interaction) on a target device.
