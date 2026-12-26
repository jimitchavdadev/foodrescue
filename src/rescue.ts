import { cloneListing, matchEligibleRecipients, normalizeSafety, parseIsoMs } from "./matching";
import type {
  CreateListingInput,
  HandoverProof,
  ImpactReport,
  RecipientMatch,
  RecipientProfile,
  SafetyChecklist,
  SurplusListing,
} from "./types";

export type {
  CreateListingInput,
  HandoverProof,
  ImpactReport,
  ListingStatus,
  RecipientMatch,
  RecipientProfile,
  SafetyChecklist,
  SurplusListing,
} from "./types";

/** Conversion factor: ~2.2 meals per kg of rescued surplus food (USDA/ReFED). */
const MEALS_PER_KG = 2.2;

/**
 * Coordinates surplus food listings, expiry enforcement, recipient matching,
 * food-safety checklist verification, handover proof, and impact reporting.
 */
export class FoodRescueEngine {
  private listings: SurplusListing[] = [
    {
      id: 1,
      donorName: "Valley Fresh Co-op",
      foodItem: "Organic Apples & Pears",
      category: "produce",
      quantityKg: 180,
      expiresAtIso: "2026-12-21T18:00:00Z",
      coldChainRequired: false,
      safetyChecked: false,
      status: "available",
    },
  ];
  private nextId = 2;

  createListing(input: CreateListingInput, nowIso = new Date().toISOString()): SurplusListing {
    const donorName = input.donorName.trim();
    const foodItem = input.foodItem.trim();
    if (!donorName || !foodItem) {
      throw new Error("donorName and foodItem are required");
    }
    if (!Number.isFinite(input.quantityKg) || input.quantityKg <= 0) {
      throw new Error("quantityKg must be a positive number");
    }
    const expiresMs = parseIsoMs(input.expiresAtIso, "expiresAtIso");
    const nowMs = parseIsoMs(nowIso, "nowIso");
    if (expiresMs <= nowMs) {
      throw new Error("expiresAtIso must be in the future");
    }
    const created: SurplusListing = {
      id: this.nextId++,
      donorName,
      foodItem,
      category: (input.category || "general").trim().toLowerCase(),
      quantityKg: Number(input.quantityKg.toFixed(2)),
      expiresAtIso: new Date(expiresMs).toISOString(),
      coldChainRequired: Boolean(input.coldChainRequired),
      safetyChecked: false,
      status: "available",
    };
    this.listings.push(created);
    return cloneListing(created);
  }

  expireStaleListings(nowIso = new Date().toISOString()): number {
    const nowMs = parseIsoMs(nowIso, "nowIso");
    let expiredCount = 0;
    for (const item of this.listings) {
      if (item.status === "available" && Date.parse(item.expiresAtIso) <= nowMs) {
        item.status = "expired";
        expiredCount += 1;
      }
    }
    return expiredCount;
  }

  listAvailable(nowIso = new Date().toISOString()): SurplusListing[] {
    this.expireStaleListings(nowIso);
    return this.listings.filter((l) => l.status === "available").map(cloneListing);
  }

  listAll(): SurplusListing[] {
    return this.listings.map(cloneListing);
  }

  matchRecipients(
    listingId: number,
    recipients: RecipientProfile[],
    nowIso = new Date().toISOString(),
  ): RecipientMatch[] {
    this.expireStaleListings(nowIso);
    const item = this.listings.find((l) => l.id === listingId);
    if (!item) throw new Error("Listing not found");
    if (item.status !== "available") {
      throw new Error("Listing is not available for matching");
    }
    return matchEligibleRecipients(item, recipients);
  }

  claimListing(
    id: number,
    recipientName: string,
    safety: boolean | SafetyChecklist,
    nowIso = new Date().toISOString(),
  ): SurplusListing {
    this.expireStaleListings(nowIso);
    const item = this.listings.find((l) => l.id === id);
    if (!item) throw new Error("Listing not found");
    if (item.status === "expired") throw new Error("Listing has expired");
    if (item.status !== "available") throw new Error("Listing is already claimed or handed over");
    const cleanRecipient = recipientName.trim();
    if (!cleanRecipient) throw new Error("recipientName is required");
    const { passed, checklist } = normalizeSafety(safety);
    if (!passed) throw new Error("Food-safety checklist must be completed before claiming");
    item.status = "claimed";
    item.safetyChecked = true;
    item.safetyChecklist = checklist;
    item.recipientName = cleanRecipient;
    return cloneListing(item);
  }

  confirmHandover(
    id: number,
    proof?: Omit<HandoverProof, "handedOverAtIso"> & { handedOverAtIso?: string },
    nowIso = new Date().toISOString(),
  ): SurplusListing {
    const item = this.listings.find((l) => l.id === id);
    if (!item) throw new Error("Listing not found");
    if (item.status !== "claimed") throw new Error("Listing must be claimed first");
    const handedOverAtIso = proof?.handedOverAtIso ?? nowIso;
    parseIsoMs(handedOverAtIso, "handedOverAtIso");
    const receivedBy = (proof?.receivedBy ?? item.recipientName ?? "").trim();
    if (!receivedBy) throw new Error("Handover proof receivedBy is required");
    item.status = "handed_over";
    item.handoverProof = {
      receivedBy,
      handedOverAtIso,
      note: proof?.note?.trim() || undefined,
      photoRef: proof?.photoRef?.trim() || undefined,
    };
    return cloneListing(item);
  }

  impactReport(): ImpactReport {
    let rescuedKg = 0;
    let completedHandovers = 0;
    let activeAvailableKg = 0;
    let expiredKg = 0;
    for (const l of this.listings) {
      if (l.status === "handed_over") {
        rescuedKg += l.quantityKg;
        completedHandovers += 1;
      } else if (l.status === "available") {
        activeAvailableKg += l.quantityKg;
      } else if (l.status === "expired") {
        expiredKg += l.quantityKg;
      }
    }
    return {
      rescuedKg: Number(rescuedKg.toFixed(2)),
      mealsEquivalent: Math.round(rescuedKg * MEALS_PER_KG),
      completedHandovers,
      activeAvailableKg: Number(activeAvailableKg.toFixed(2)),
      expiredKg: Number(expiredKg.toFixed(2)),
    };
  }
}
