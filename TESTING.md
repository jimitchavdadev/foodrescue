# FoodRescue — Testing Guide

```bash
npm run build
npm test
bash scripts/check_line_limit.sh
```

Verified on `audit/remediation`:
- `tsc --noEmit`: 0 errors
- `vitest run` (`src/rescue.spec.ts`): 4/4 tests passed (safety checklist, handover proof, double-claim/regression guards, listing creation/expiry/clone isolation, recipient matching)
- `scripts/check_line_limit.sh`: passed (all `.ts`/`.sh` files <= 200 lines)
