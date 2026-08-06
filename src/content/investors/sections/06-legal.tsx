import { DocRow } from "@/components/investors/DocRow";
import { RiskCard } from "@/components/investors/RiskCard";
import { brand } from "@/content/investors/brand";

export function Content() {
  return (
    <div className="space-y-10">
      <section aria-labelledby="risks">
        <h2
          id="risks"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Material risks
        </h2>
        <div className="mt-4 grid gap-4">
          <RiskCard
            title="Trademark / brand proximity"
            level="Medium"
            body={`"${brand.name}" replaced a higher-risk working name but still requires formal UK / EU / US clearance given phonetic proximity to marks and slogans held by major rights holders in the trading-card category. Category platforms generally operate by tokenising legally purchased physical cards without official IP licensing — a gray zone that invites scrutiny as volumes scale.`}
            mitigation="Clearance search is a pre-launch gating item. Brand is config-driven so a further rename is a one-line change. Product carries no third-party branding — cards are inventory, not identity. Formal IP / licensing strategy to follow counsel advice before public marketing that could imply affiliation."
          />
          <RiskCard
            title="Gambling regulation — randomised paid packs"
            level="High"
            body="UK / EU regimes attach to where the customer is, not where the operator is incorporated. Randomised paid packs can fall inside gambling definitions depending on structure, disclosure, and local rules."
            mitigation="(a) Formal counsel opinion on whether the floor-value / published-odds / redemption structure sits outside the relevant definitions is the primary gating item. (b) The application ships a jurisdiction-gating layer — per-vendor country allowlists with the pack mechanic toggleable per market (fixed-price sales stay on everywhere) — so market entry follows legal clearance, not the reverse. (c) Licensing strategy, if required, to be selected on counsel's advice."
          />
          <RiskCard
            title="Custodial trust"
            level="High"
            body="The entire vaulted-token model depends on trusting the custody partner. If a platform or vault operator fails, card owners can lose practical access to the physical asset even when the token still exists on-chain. Competitors already concentrate custody with named partners (e.g. Brink's, PWCC); concentration risk travels with that choice."
            mitigation="Contracted multi-region insured facilities (UK, France, Ireland; US partner in selection). Chain of custody from intake to shelf with cert-number linkage on every token. All-risk insurance to appraised value. Redemption path is burn → insured shipment from the holding facility; vaults never handle customer funds."
          />
          <RiskCard
            title="Securities & tokenised RWA regulation"
            level="High"
            body="US regulators have stated that tokenised securities remain securities. Depending on structure, marketing, and secondary-market design, tokenised collectibles and related instruments may require registration or an available exemption. Regulatory scrutiny rises with category volume (hundreds of millions in monthly on-chain spend)."
            mitigation="Counsel review of token / pack / marketplace structure before launch in each target jurisdiction. Jurisdiction-gating layer limits where packs and secondary trading are offered. No yield, lending, or Collectibles-Fi features at launch — product stays within buy / rip / trade / redeem until a separate legal track clears."
          />
          <RiskCard
            title="Market structure & sentiment"
            level="Medium"
            body="Thin liquidity in specialised segments invites coordinated price manipulation. Token and platform valuations can also correlate with broader crypto sentiment rather than underlying collectible values — though June 2026 saw record tokenised-card spending while Bitcoin fell over 20%, suggesting partial decoupling."
            mitigation="Published odds, guaranteed pack floor, and transparent buyback / secondary pricing reduce information asymmetry. Genesis inventory valuation marks against sold comps and population data. No native speculative token in the launch design; checkout is stablecoin via icpay."
          />
        </div>
      </section>

      <section aria-labelledby="legal-docs">
        <h2
          id="legal-docs"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Documents
        </h2>
        <div className="mt-4 rounded-lg border border-[var(--inv-border)] bg-[var(--inv-panel)] px-4">
          <DocRow
            title="Trademark clearance memo"
            href="/docs/investors/trademark-clearance-memo.pdf"
            status="prep"
            meta="PDF · UK / EU / US"
          />
          <DocRow
            title="Gambling regulation analysis"
            href="/docs/investors/gambling-regulation-analysis.pdf"
            status="prep"
            meta="PDF · counsel opinion track"
          />
          <DocRow
            title="Asset contribution terms (draft)"
            href="/docs/investors/asset-contribution-terms.pdf"
            status="prep"
            meta="PDF · genesis inventory"
          />
        </div>
      </section>
    </div>
  );
}
