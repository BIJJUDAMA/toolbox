# Cards and concentric corners

Group information that people evaluate together. Put the identifying attribute and deciding value first. Use the same order and alignment across comparable cards. Use a list or table when comparison depends on scanning columns. A card with secondary actions needs separate accessible controls.

For concentric circular corners, subtract the distance between the two outer edges. With uniform padding and no border, inner radius = max(0, outer radius − padding). Include the parent border in the inset when measuring from its outer border edge. A 24px outer radius, 1px border, and 7px padding produce a 16px child radius. This is a geometric design convention derived from offset curves. [CSS corner shaping](https://www.w3.org/TR/css-backgrounds-3/#corner-shaping)

```css
.card {
  --radius: 24px;
  --border: 1px;
  --inset: 7px;
  border: var(--border) solid var(--edge-color);
  border-radius: var(--radius);
  padding: var(--inset);
}
.card > .media {
  border-radius: max(0px, calc(var(--radius) - var(--border) - var(--inset)));
}
```

For unequal insets, calculate the horizontal and vertical radius separately at each affected corner. Use the rule on adjacent enclosing surfaces. An independent pill button inside a card can keep its own shape. Keep gaps inside related groups smaller than gaps between groups and align image, heading, and action to a common inset. Clip imagery at its own surface so focus outlines can extend outside controls.
