import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { SectionNav } from "@/components/investors/SectionNav";
import { SlabLabel } from "@/components/investors/SlabLabel";
import { getSection, registry } from "@/content/investors/registry";
import { hasInvestorSession } from "@/lib/investors/session";

type Props = {
  params: Promise<{ section: string }>;
};

export function generateStaticParams() {
  return registry.map((s) => ({ section: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section: slug } = await params;
  const section = getSection(slug);
  if (!section) return {};
  return {
    title: `${section.index} · ${section.title}`,
  };
}

export default async function InvestorSectionPage({ params }: Props) {
  if (!(await hasInvestorSession())) {
    redirect("/investors");
  }

  const { section: slug } = await params;
  const section = getSection(slug);
  if (!section) notFound();

  const Content = section.contentModule;

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
      <SlabLabel
        index={section.index}
        title={section.title}
        sub={section.sub}
      />
      <div className="mt-8">
        <Content />
      </div>
      <SectionNav current={section} />
    </article>
  );
}
