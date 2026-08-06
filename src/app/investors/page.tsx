import { redirect } from "next/navigation";
import { Gate } from "@/components/investors/Gate";
import { hasInvestorSession } from "@/lib/investors/session";

export default async function InvestorsGatePage() {
  if (await hasInvestorSession()) {
    redirect("/investors/overview");
  }

  return <Gate />;
}
