# FoodRescue — Food Surplus Redistribution Engine

TypeScript domain engine (`FoodRescueEngine`) for surplus food redistribution workflows:
- Surplus listing creation and defensive state isolation (`createListing`, `listAvailable`, `listAll`)
- Expiry-window enforcement (`expireStaleListings`)
- Cold-chain, category, capacity, and distance-based recipient matching (`matchRecipients`)
- Structured food-safety checklist verification on claim (`claimListing`)
- Handover proof recording (`confirmHandover`)
- Rescued-weight, meal-equivalent (`2.2 meals/kg`), and expiration impact reporting (`impactReport`)

> **Scope Note:** This repository currently implements the TypeScript domain engine and Vitest unit/workflow suite only. There is no HTTP backend API, database layer, or Svelte/browser UI wired yet.
