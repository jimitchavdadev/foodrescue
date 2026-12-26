# FoodRescue — Surplus Food Redistribution Engine

FoodRescue is a strict TypeScript domain engine (`FoodRescueEngine`) that models surplus food redistribution workflows: validated listing creation, expiry-window enforcement, cold-chain and capacity-aware recipient matching, structured food-safety checklists, handover proof recording, and rescued-meal impact accounting.

> **Scope Notice:** This repository currently implements the TypeScript domain engine and Vitest verification suite only. There is no HTTP API server, persistent database, or web UI wired in this repository (and therefore no UI screenshots).

## Table of Contents

- [Problem Statement](#problem-statement)
- [Key Capabilities](#key-capabilities)
- [Technology Stack](#technology-stack)
- [Architecture Overview](#architecture-overview)
- [Core Workflows & Modules](#core-workflows--modules)
- [Project Structure](#project-structure)
- [Installation, Build & Testing](#installation-build--testing)
- [Verified Test Results](#verified-test-results)
- [Known Limitations & Roadmap](#known-limitations--roadmap)
- [Documentation Index](#documentation-index)
- [Contributing](#contributing)

## Problem Statement

Perishable surplus food from farms, wholesalers, and co-ops often spoils before reaching food banks because manual coordination fails to enforce expiry cutoffs, cold-storage requirements, and food-safety sign-offs. FoodRescue encodes those invariants directly in a deterministic state machine.

## Key Capabilities

| Capability | Implementation | Status |
|---|---|---|
| Surplus listing creation | `createListing()` validates non-empty donor/item, positive `quantityKg`, and future `expiresAtIso` | Implemented & Verified |
| Expiry window enforcement | `expireStaleListings()` transitions overdue `available` listings to `expired` before listing, matching, or claiming | Implemented & Verified |
| Recipient matching | `matchRecipients()` filters by cold-storage capability, category, and capacity, then ranks by capacity fit & distance | Implemented & Verified |
| Food-safety checklist & claim guards | `claimListing()` requires `available` status, trimmed `recipientName`, and passing `SafetyChecklist` | Implemented & Verified |
| Handover proof & lifecycle | `confirmHandover()` requires `claimed` state and records `HandoverProof` (`receivedBy`, timestamp, note, photo ref) | Implemented & Verified |
| Impact reporting | `impactReport()` computes `rescuedKg`, `mealsEquivalent` (`2.2` meals/kg), `completedHandovers`, `activeAvailableKg`, and `expiredKg` | Implemented & Verified |

## Technology Stack

- **Language:** TypeScript 5.7 (`strict: true`, `ES2022`)
- **Test Runner:** Vitest 3.0
- **Unused Manifest Dependency:** `svelte` (`^5.19.0`) is listed in `package.json` but not imported or built.

## Architecture Overview

```mermaid
flowchart LR
  Caller["Caller / Test Suite"] --> Engine["FoodRescueEngine (src/rescue.ts)"]
  Engine --> Matcher["matchEligibleRecipients & Helpers (src/matching.ts)"]
  Engine --> Types["Domain Contracts (src/types.ts)"]
  Engine --> State["In-Memory Listings (Defensive Clones)"]
```

## Core Workflows & Modules

1. **Listing Lifecycle:** `available` -> `claimed` (via `claimListing`) -> `handed_over` (via `confirmHandover`), or `available` -> `expired` (via `expireStaleListings`). Double-claiming and state regression are blocked.
2. **State Isolation:** `cloneListing()` returns deep copies of `SurplusListing`, `SafetyChecklist`, and `HandoverProof` so external callers cannot mutate engine state directly.
3. **Modules:**
   - [`src/types.ts`](./src/types.ts) — Domain interfaces (`SurplusListing`, `SafetyChecklist`, `HandoverProof`, `RecipientProfile`, `RecipientMatch`, `ImpactReport`).
   - [`src/matching.ts`](./src/matching.ts) — `cloneListing`, `parseIsoMs`, `normalizeSafety`, and `matchEligibleRecipients`.
   - [`src/rescue.ts`](./src/rescue.ts) — `FoodRescueEngine` class.
   - [`src/rescue.spec.ts`](./src/rescue.spec.ts) — 4 Vitest workflow and invariant test suites.

## Project Structure

```text
foodrescue/
├── docs/                     # Audit, security, quality, and architecture docs
├── scripts/
│   └── check_line_limit.sh   # Enforces <= 200 lines per source file
├── src/
│   ├── matching.ts           # Pure matching and cloning helpers
│   ├── rescue.spec.ts        # Vitest unit & workflow suite
│   ├── rescue.ts             # FoodRescueEngine state machine
│   └── types.ts              # Strict TypeScript domain contracts
├── package.json
└── tsconfig.json
```

## Installation, Build & Testing

```bash
npm ci
npm run build                    # Runs tsc --noEmit
npm test                         # Runs vitest run
bash scripts/check_line_limit.sh # Verifies <= 200 lines/file
```

No environment variables are required.

## Verified Test Results

- `npx tsc --noEmit`: **0 errors** (`strict: true`)
- `npm test` (`vitest run`): **4/4 tests passed** in `src/rescue.spec.ts` (safety checklist & handover proof, double-claim & state-regression guards, listing creation/expiry/clone isolation, recipient matching)
- `bash scripts/check_line_limit.sh`: **Passed** (max file length: 177 lines)

## Known Limitations & Roadmap

- **Limitations:** No HTTP REST API, persistent database, authentication/RBAC, or Svelte browser UI is implemented; state resets when the `FoodRescueEngine` instance is garbage-collected.
- **Roadmap:** Add a persistent relational store (PostgreSQL/SQLite), authenticated donor/recipient endpoints, and a SvelteKit operational dashboard.

## Documentation Index

- [Audit Report](./docs/AUDIT_REPORT.md)
- [Feature Verification Matrix](./docs/FEATURE_VERIFICATION_MATRIX.md)
- [Defect Register](./docs/DEFECT_REGISTER.md)
- [Security Audit](./docs/SECURITY_AUDIT.md)
- [Final Quality Report](./docs/FINAL_QUALITY_REPORT.md)

## Contributing

Fork or branch from `dev`, keep all source files under 200 lines (`bash scripts/check_line_limit.sh`), and ensure `npm run build` and `npm test` pass before submitting changes.

## License

Copyright 2026 Jimit Chavda. Licensed under the [Apache License, Version 2.0](LICENSE).
