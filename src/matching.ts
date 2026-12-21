import type { RecipientMatch, RecipientProfile, SafetyChecklist, SurplusListing } from "./types";

export function cloneListing(item: SurplusListing): SurplusListing {
  return {
    ...item,
    safetyChecklist: item.safetyChecklist ? { ...item.safetyChecklist } : undefined,
    handoverProof: item.handoverProof ? { ...item.handoverProof } : undefined,
  };
}

export function parseIsoMs(iso: string, field: string): number {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) {
    throw new Error(`Invalid ISO timestamp for ${field}`);
  }
  return ms;
}

export function normalizeSafety(input: boolean | SafetyChecklist): {
  passed: boolean;
  checklist?: SafetyChecklist;
} {
  if (typeof input === "boolean") {
    return { passed: input };
  }
  const passed = input.temperatureOk && input.packagingIntact && input.allergenLabeled;
  return { passed, checklist: { ...input } };
}

export function matchEligibleRecipients(
  item: SurplusListing,
  recipients: RecipientProfile[],
): RecipientMatch[] {
  const matches: RecipientMatch[] = [];
  for (const r of recipients) {
    if (!r.name.trim() || r.maxCapacityKg < item.quantityKg) continue;
    if (item.coldChainRequired && !r.hasColdStorage) continue;
    const cats = r.acceptedCategories.map((c) => c.trim().toLowerCase());
    if (cats.length > 0 && !cats.includes("all") && !cats.includes(item.category)) continue;
    const capacitySlackRatio = Math.min(1, item.quantityKg / r.maxCapacityKg);
    const distanceScore = Math.max(0, 60 - Math.min(60, r.distanceKm * 1.5));
    const score = Number((40 * capacitySlackRatio + distanceScore).toFixed(1));
    const reasons = [
      `Capacity ${r.maxCapacityKg}kg >= ${item.quantityKg}kg`,
      `${r.distanceKm}km away`,
    ];
    if (item.coldChainRequired) reasons.push("Cold-storage verified");
    matches.push({ recipientName: r.name.trim(), score, distanceKm: r.distanceKm, reasons });
  }
  return matches.sort((a, b) => b.score - a.score || a.distanceKm - b.distanceKm);
}
