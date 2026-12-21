export type ListingStatus = "available" | "claimed" | "handed_over" | "expired";

export interface SafetyChecklist {
  temperatureOk: boolean;
  packagingIntact: boolean;
  allergenLabeled: boolean;
  inspectorName?: string;
}

export interface HandoverProof {
  receivedBy: string;
  handedOverAtIso: string;
  note?: string;
  photoRef?: string;
}

export interface SurplusListing {
  id: number;
  donorName: string;
  foodItem: string;
  category: string;
  quantityKg: number;
  expiresAtIso: string;
  coldChainRequired: boolean;
  safetyChecked: boolean;
  safetyChecklist?: SafetyChecklist;
  status: ListingStatus;
  recipientName?: string;
  handoverProof?: HandoverProof;
}

export interface CreateListingInput {
  donorName: string;
  foodItem: string;
  category?: string;
  quantityKg: number;
  expiresAtIso: string;
  coldChainRequired?: boolean;
}

export interface RecipientProfile {
  name: string;
  maxCapacityKg: number;
  hasColdStorage: boolean;
  acceptedCategories: string[];
  distanceKm: number;
}

export interface RecipientMatch {
  recipientName: string;
  score: number;
  distanceKm: number;
  reasons: string[];
}

export interface ImpactReport {
  rescuedKg: number;
  mealsEquivalent: number;
  completedHandovers: number;
  activeAvailableKg: number;
  expiredKg: number;
}
