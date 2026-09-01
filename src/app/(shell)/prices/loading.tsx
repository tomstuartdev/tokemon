import { LoadingBlock } from "@/components/misc";

export default function PricesLoading() {
  return (
    <div className="min-h-[70vh] bg-black">
      <LoadingBlock label="Loading market trends…" />
    </div>
  );
}
