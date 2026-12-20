import { describe, expect, it } from "vitest";
import { FoodRescueEngine } from "./rescue";

describe("FoodRescueEngine", () => {
  it("enforces food-safety checklist and computes impact metrics on handover", () => {
    const engine = new FoodRescueEngine();
    expect(() => engine.claimListing(1, "City Pantry", false)).toThrow();
    const claimed = engine.claimListing(1, "City Pantry", true);
    expect(claimed.status).toBe("claimed");
    const done = engine.confirmHandover(1);
    expect(done.status).toBe("handed_over");
    expect(engine.impactReport()).toEqual({ rescuedKg: 180, mealsEquivalent: 396 });
  });
});
