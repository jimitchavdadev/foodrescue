# Defect Register — FoodRescue

| ID | Severity | Affected Feature | Description & Root Cause | Fix Applied | Verification | Status |
|---|---|---|---|---|---|---|
| FR-001 | P0 | Documentation / Truthfulness | 14 boilerplate `docs/*.md` files falsely claimed a full-stack Svelte + REST + PostgreSQL + Docker app was `IMPLEMENTED AND VERIFIED`. | Rewrote `README.md`, `PROJECT_STATUS.md`, `TESTING.md`, and `docs/*` to state actual domain-engine scope. | Manual file inspection | Fixed |
| FR-002 | P1 | `claimListing` State Machine | Missing `item.status !== "available"` check allowed double-claims and regressing `handed_over` -> `claimed`. | Added explicit `status === "expired"` and `status !== "available"` guards. | `src/rescue.spec.ts` test 2 | Fixed |
| FR-003 | P1 | `listAvailable` Isolation | Returned all listings regardless of status and leaked raw mutable object references. | Filtered `status === "available"` after expiring stale items and returned deep clones (`cloneListing`). | `src/rescue.spec.ts` tests 1 & 3 | Fixed |
| FR-004 | P1 | Expiry Window Enforcement | `expiresAtIso` was never parsed or enforced; expired food could be claimed. | Added `parseIsoMs` and `expireStaleListings` checks before listing/matching/claiming. | `src/rescue.spec.ts` test 3 | Fixed |
| FR-005 | P2 | Advertised Features Missing | `createListing`, `matchRecipients`, and `HandoverProof` were advertised in `README.md` but unimplemented. | Implemented `createListing`, `matchEligibleRecipients` (`src/matching.ts`), and `HandoverProof`. | `src/rescue.spec.ts` tests 1, 3, 4 | Fixed |
| FR-006 | P2 | Input Validation & Errors | Accepted blank `recipientName`; `confirmHandover(999)` threw `"Listing must be claimed first"`. | Added trimmed `recipientName` check and distinct `"Listing not found"` error. | `src/rescue.spec.ts` test 2 | Fixed |
| FR-007 | P2 | Full-Stack Runtime Missing | No HTTP API, persistent DB, or Svelte UI exists (`"svelte"` in `package.json` is unused). | Documented explicitly as unimplemented scope; left `package.json` lockfile intact. | Final Quality Gate | Open (Out of library scope) |
