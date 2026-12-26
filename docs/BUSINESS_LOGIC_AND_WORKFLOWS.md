# Business Logic & Workflows — FoodRescue

1. `createListing`: Validates donor, item, positive quantity, and future `expiresAtIso`.
2. `expireStaleListings`: Marks expired `available` listings as `expired`.
3. `matchRecipients`: Filters by capacity, cold storage, and category; scores by capacity fit and distance.
4. `claimListing`: Enforces `available` state, non-empty recipient, and passing `SafetyChecklist`.
5. `confirmHandover`: Requires `claimed` state and records `HandoverProof`.
6. `impactReport`: Aggregates rescued kg, meal equivalents (`2.2/kg`), handovers, available kg, and expired kg.
