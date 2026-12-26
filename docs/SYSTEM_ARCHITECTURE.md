# System Architecture — FoodRescue

Single-package TypeScript library (`src/types.ts`, `src/matching.ts`, `src/rescue.ts`) tested with Vitest (`src/rescue.spec.ts`). State is held in memory per `FoodRescueEngine` instance. No backend HTTP server, database, or frontend runtime exists.
