# Glassmorphism

Translucent material revealing context behind a floating control layer.

Put glass where content actually passes underneath, such as a map toolbar or media controls. Give the glass a tint, a thin edge highlight, and enough opacity to carry text over the busiest background. Start with one floating layer above an opaque content surface. For Apple-native materials or an Apple-inspired web toolbar, consult the platform and web implementation notes in the [Liquid Glass guide](../apple/hig/liquid-glass.md).

For a photo viewer, keep the photo unobstructed and use a compact glass tool strip. Use one shared material behind the controls. Give selected tools a solid indicator and named state. Test the strip over white sky, dark foliage, and high-frequency detail.

Fade and translate the strip slightly as a unit. Keep blur radius steady during motion. Supply an opaque surface as the baseline and enable backdrop filtering progressively. Use the opaque treatment for reduced transparency, and reduce displacement for reduced motion. Verify scrolling performance on the smallest supported device.
