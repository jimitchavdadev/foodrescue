import { describe, expect, it } from "vitest";
import { FoodRescueEngine, type RecipientProfile } from "./rescue";

const NOW = "2026-12-21T10:00:00Z";
const FUTURE = "2026-12-21T20:00:00Z";
const AFTER_SEED_EXPIRY = "2026-12-22T00:00:00Z";

describe("FoodRescueEngine", () => {
  it("enforces structured food-safety checklist, handover proof, and impact metrics", () => {
    const engine = new FoodRescueEngine();
    expect(() =>
      engine.claimListing(
        1,
        "City Pantry",
        { temperatureOk: true, packagingIntact: false, allergenLabeled: true },
        NOW,
      ),
    ).toThrow("Food-safety checklist must be completed before claiming");

    const claimed = engine.claimListing(
      1,
      "City Pantry",
      { temperatureOk: true, packagingIntact: true, allergenLabeled: true, inspectorName: "Ava" },
      NOW,
    );
    expect(claimed.status).toBe("claimed");
    expect(claimed.safetyChecked).toBe(true);

    expect(engine.listAvailable(NOW)).toHaveLength(0);

    const done = engine.confirmHandover(
      1,
      { receivedBy: "M. Chen", note: "2 pallets intact", photoRef: "proof-001.jpg" },
      "2026-12-21T12:00:00Z",
    );
    expect(done.status).toBe("handed_over");
    expect(done.handoverProof?.receivedBy).toBe("M. Chen");
    expect(engine.impactReport()).toEqual({
      rescuedKg: 180,
      mealsEquivalent: 396,
      completedHandovers: 1,
      activeAvailableKg: 0,
      expiredKg: 0,
    });
  });

  it("blocks double-claiming, state regression, blank recipients, and invalid handover IDs", () => {
    const engine = new FoodRescueEngine();
    expect(() => engine.claimListing(999, "Pantry", true, NOW)).toThrow("Listing not found");
    expect(() => engine.claimListing(1, "   ", true, NOW)).toThrow("recipientName is required");
    expect(() => engine.confirmHandover(999)).toThrow("Listing not found");
    expect(() => engine.confirmHandover(1)).toThrow("Listing must be claimed first");

    engine.claimListing(1, "City Pantry", true, NOW);
    expect(() => engine.claimListing(1, "Other Pantry", true, NOW)).toThrow(
      "Listing is already claimed or handed over",
    );
    engine.confirmHandover(1, undefined, NOW);
    expect(() => engine.claimListing(1, "Attacker", true, NOW)).toThrow(
      "Listing is already claimed or handed over",
    );
  });

  it("creates listings, validates inputs, enforces expiry windows, and isolates returned clones", () => {
    const engine = new FoodRescueEngine();
    expect(() =>
      engine.createListing(
        { donorName: "", foodItem: "Milk", quantityKg: 10, expiresAtIso: FUTURE },
        NOW,
      ),
    ).toThrow("donorName and foodItem are required");
    expect(() =>
      engine.createListing(
        { donorName: "Dairy", foodItem: "Milk", quantityKg: -5, expiresAtIso: FUTURE },
        NOW,
      ),
    ).toThrow("quantityKg must be a positive number");
    expect(() =>
      engine.createListing(
        { donorName: "Dairy", foodItem: "Milk", quantityKg: 10, expiresAtIso: "2026-12-20T00:00:00Z" },
        NOW,
      ),
    ).toThrow("expiresAtIso must be in the future");

    const dairy = engine.createListing(
      {
        donorName: "Green Valley Dairy",
        foodItem: "Fresh Yogurt",
        category: "Dairy",
        quantityKg: 50,
        expiresAtIso: FUTURE,
        coldChainRequired: true,
      },
      NOW,
    );
    dairy.status = "handed_over";
    expect(engine.listAvailable(NOW).find((l) => l.id === dairy.id)?.status).toBe("available");

    expect(() => engine.claimListing(1, "Late Pantry", true, AFTER_SEED_EXPIRY)).toThrow(
      "Listing has expired",
    );
    expect(engine.impactReport().expiredKg).toBe(230);
  });

  it("matches eligible recipients by cold-chain capability, category, capacity, and distance", () => {
    const engine = new FoodRescueEngine();
    const chilled = engine.createListing(
      {
        donorName: "Harbor Catch",
        foodItem: "Fresh Salmon",
        category: "seafood",
        quantityKg: 60,
        expiresAtIso: FUTURE,
        coldChainRequired: true,
      },
      NOW,
    );
    const recipients: RecipientProfile[] = [
      {
        name: "No-Fridge Shelter",
        maxCapacityKg: 200,
        hasColdStorage: false,
        acceptedCategories: ["all"],
        distanceKm: 1,
      },
      {
        name: "Far Cold Hub",
        maxCapacityKg: 120,
        hasColdStorage: true,
        acceptedCategories: ["seafood", "produce"],
        distanceKm: 20,
      },
      {
        name: "Near Cold Kitchen",
        maxCapacityKg: 75,
        hasColdStorage: true,
        acceptedCategories: ["seafood"],
        distanceKm: 3,
      },
    ];
    const matches = engine.matchRecipients(chilled.id, recipients, NOW);
    expect(matches.map((m) => m.recipientName)).toEqual([
      "Near Cold Kitchen",
      "Far Cold Hub",
    ]);
    expect(matches[0].score).toBeGreaterThan(matches[1].score);
  });
});
