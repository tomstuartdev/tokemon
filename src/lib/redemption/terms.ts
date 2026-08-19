/**
 * Published redemption commercial terms.
 * Marked PLACEHOLDER until founders lock real fee / SLA numbers.
 */

export const REDEMPTION_TERMS = {
  /** Insured tracked shipping fee (GBP, catalogue currency). */
  shippingFeeGBP: 14.99,
  /** Inclusive working-day delivery window (UK default). */
  deliveryWorkingDaysMin: 5,
  deliveryWorkingDaysMax: 10,
  deliveryRegionLabel: "UK",
  /**
   * True until counsel / ops confirm live figures.
   * UI must surface this so vagueness is not silent.
   */
  isPlaceholder: true as boolean,
  custodianName: "Toko",
  productSourceOfTruth: "Catcha",
  custodialSourceOfTruth: "Toko",
} as const;

export function redemptionDeliveryCopy(): string {
  const { deliveryWorkingDaysMin, deliveryWorkingDaysMax, deliveryRegionLabel } =
    REDEMPTION_TERMS;
  return `${deliveryWorkingDaysMin}–${deliveryWorkingDaysMax} working days (${deliveryRegionLabel})`;
}
