# Forms and task flows

Model the operation in dependency order. In a booking flow choose dates, select availability, review the total, then confirm. Present information needed to make each decision before its control. Group optional preferences behind a named disclosure. For longer flows give each step a meaningful name, preserve entered values on back navigation, and indicate progress when the sequence is known. [WAI multi-page forms](https://www.w3.org/WAI/tutorials/forms/multi-page/)

Use persistent labels, appropriate input types, autofill, and an explicit next action. Associate instructions and errors with the field. Expand invalid optional sections before focusing the first error. Keep the submit action reachable above a mobile keyboard. A completion checkmark can acknowledge a saved step while text announces the result. Retain draft values across failed submissions.

For checkout, distinguish a confirmed failure from an unknown result. After a timeout, check the existing order before offering another payment. If availability changes at review, identify the affected item, keep valid details, and return the user to the choice that needs attention. See [action states](actions.md) for submission feedback.

## Range controls

For a dial or fader, start with a labeled native range input or its framework equivalent. Expose the current value, unit, bounds, and step. Provide keyboard increments and an editable value or step controls when precise adjustment matters. Keep a visible focus ring around the operable control as the knob rotates or slides.
