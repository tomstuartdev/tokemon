import Link from "next/link";
import { REDEMPTION_TERMS } from "@/lib/redemption/terms";

/**
 * Vault custody trust strip (F4 / L2 ingredients on vault surfaces).
 * Names Toko explicitly — "securely stored" without attribution reads as evasive.
 */
export function CustodyTrustStrip({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  const { custodianName, productSourceOfTruth, custodialSourceOfTruth } =
    REDEMPTION_TERMS;

  if (compact) {
    return (
      <p className={`text-sm text-secondary ${className}`}>
        Held by <strong className="text-primary">{custodianName}</strong> ·
        graded PSA / CGC / BGS · insured in vault · nothing ships unless you
        redeem
      </p>
    );
  }

  return (
    <aside
      aria-label="Custody and trust"
      className={`rounded-2xl border border-hairline bg-surface px-5 py-4 ${className}`}
    >
      <p className="text-[10px] font-bold uppercase tracking-widest text-secondary">
        Vault custody
      </p>
      <ul className="mt-3 grid gap-2 text-sm text-secondary sm:grid-cols-2">
        <li>
          Custodian:{" "}
          <strong className="text-primary">{custodianName}</strong> — physical
          slabs in insured facilities
        </li>
        <li>
          Grading: <strong className="text-primary">PSA / CGC / BGS</strong> only
        </li>
        <li>
          Insurance: all-risk cover while vaulted; shipping insured on redeem
        </li>
        <li>
          Backing: one-to-one — {productSourceOfTruth} records ownership;{" "}
          {custodialSourceOfTruth} holds the slab
        </li>
      </ul>
      <p className="mt-3 text-xs text-muted">
        Cards rest in your vault by default. Physical delivery is a deliberate
        redeem — never automatic.{" "}
        <Link href="/how-it-works" className="text-link hover:underline">
          How it works
        </Link>
      </p>
    </aside>
  );
}
