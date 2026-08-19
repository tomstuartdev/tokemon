/**
 * Product-facing vault item status machine (mirrors vault_items).
 * Catcha DB = product source of truth; Toko = custodial source of truth.
 * Client must not invent a parallel inventory state.
 */
import type { CardStatus } from "@/types";

export const VAULT_STATUS_LABEL: Record<CardStatus, string> = {
  vaulted: "Vaulted",
  listed: "Listed",
  redemption_pending: "Redeeming — Toko preparing shipment",
  shipped: "Shipped — token retired",
};

/** Statuses still shown in the collection vault grid. */
export const VAULT_FILTER_STATUSES: CardStatus[] = [
  "vaulted",
  "listed",
  "redemption_pending",
  "shipped",
];

export function canRedeemStatus(status: CardStatus): boolean {
  return status === "vaulted";
}

export function canSellStatus(status: CardStatus): boolean {
  return status === "vaulted";
}
