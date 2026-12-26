# End-to-End Test Report — FoodRescue

## Execution Scope
- **Browser / HTTP E2E Status**: **Not Applicable (No HTTP server or browser UI exists in this repository).**
- **Domain Workflow Verification (`vitest run`)**: Executed all 4 end-to-end engine lifecycle scenarios in `src/rescue.spec.ts`.

## Results (`audit/remediation`)
- `npm run build` (`tsc --noEmit`): **PASS** (0 TypeScript errors, strict mode enabled)
- `npm test` (`vitest run`): **PASS** (1 test file, 4/4 tests passed in 11ms test execution / 648ms total)
  1. Structured food-safety checklist rejection & pass + handover proof + `impactReport()` (`180 kg`, `396` meals)
  2. Double-claim blocking, state-regression blocking (`handed_over` -> `claimed`), blank `recipientName` rejection, missing-ID error separation
  3. `createListing` validation (empty donor/item, negative quantity, past expiry), defensive copy isolation, automatic expiry (`230 kg` expired)
  4. `matchRecipients` filtering (cold-chain requirement, capacity, category) and score/distance ranking
- `bash scripts/check_line_limit.sh`: **PASS** (`matching.ts` 51, `rescue.spec.ts` 148, `rescue.ts` 177, `types.ts` 62 lines)
