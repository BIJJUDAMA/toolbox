# Client-side and browser

Trace untrusted content to rendering and navigation boundaries. Inspect context-appropriate escaping, resource origins, cross-window message validation, cookie exposure, and cache or storage behavior after logout. Treat browser-side visibility as separate from server authorization.

For an embedded preview, map the expected sender window, origin and message schema. Verify that a synthetic message from an unrelated window leaves the state unchanged. An origin check in a shared listener can cover multiple components. Confirm the component actually subscribes through that listener. [OWASP browser guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html)
