# Security Audit — FoodRescue

## Scope
In-memory TypeScript domain engine (`src/rescue.ts`, `src/matching.ts`, `src/types.ts`). No network listeners, HTTP endpoints, authentication layer, or database drivers exist.

## Verified Controls
- **Input Validation**: `createListing`, `claimListing`, and `confirmHandover` validate non-empty trimmed strings, finite positive numbers (`quantityKg > 0`), and valid ISO-8601 timestamps (`parseIsoMs`).
- **State Machine Integrity**: `claimListing` blocks claims on `"claimed"`, `"handed_over"`, and `"expired"` listings. `confirmHandover` requires `"claimed"` state.
- **Immutability / State Isolation**: `cloneListing()` returns copies of `SurplusListing`, preventing external mutation of internal engine state.

## Unresolved Risks & Gaps (Due to Library-Only Scope)
- **No Authentication / RBAC**: Safety checklist and handover proofs rely on caller-supplied values with no cryptographic signature or authenticated actor verification.
- **Unused Dependency**: `package.json` still lists `"svelte": "^5.19.0"` (not loaded at runtime).
- **Previous Doc Misrepresentation**: Prior `docs/SECURITY_AND_RELIABILITY.md` falsely claimed parameterized SQL, `.env` isolation, and HTTP validation; replaced with factual status.
