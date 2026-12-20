export interface SurplusListing {
  id: number;
  donorName: string;
  foodItem: string;
  quantityKg: number;
  expiresAtIso: string;
  safetyChecked: boolean;
  status: "available" | "claimed" | "handed_over";
  recipientName?: string;
}

export class FoodRescueEngine {
  private listings: SurplusListing[] = [
    {
      id: 1,
      donorName: "Valley Fresh Co-op",
      foodItem: "Organic Apples & Pears",
      quantityKg: 180,
      expiresAtIso: "2026-12-21T18:00:00Z",
      safetyChecked: true,
      status: "available",
    },
  ];

  listAvailable(): SurplusListing[] {
    return this.listings;
  }

  claimListing(id: number, recipientName: string, safetyChecked: boolean): SurplusListing {
    const item = this.listings.find((l) => l.id === id);
    if (!item) throw new Error("Listing not found");
    if (!safetyChecked) throw new Error("Food-safety checklist must be completed before claiming");
    item.status = "claimed";
    item.recipientName = recipientName;
    return item;
  }

  confirmHandover(id: number): SurplusListing {
    const item = this.listings.find((l) => l.id === id);
    if (!item || item.status !== "claimed") throw new Error("Listing must be claimed first");
    item.status = "handed_over";
    return item;
  }

  impactReport(): { rescuedKg: number; mealsEquivalent: number } {
    const rescuedKg = this.listings
      .filter((l) => l.status === "handed_over")
      .reduce((acc, l) => acc + l.quantityKg, 0);
    return { rescuedKg, mealsEquivalent: Math.round(rescuedKg * 2.2) };
  }
}
