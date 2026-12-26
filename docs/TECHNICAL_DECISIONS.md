# Technical Decisions — FoodRescue

- Implemented as a pure TypeScript module with `strict: true` and zero runtime dependencies (`svelte` in `package.json` is unused).
- Defensive cloning prevents callers from mutating engine state.
