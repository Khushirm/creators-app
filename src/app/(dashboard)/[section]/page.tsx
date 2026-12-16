import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SectionPlaceholder } from "@/features/dashboard/section-placeholder";
import { PLACEHOLDER_SECTIONS } from "@/features/dashboard/nav";

const slugOf = (href: string) => href.slice(1);

export function generateStaticParams() {
  return PLACEHOLDER_SECTIONS.map((s) => ({ section: slugOf(s.href) }));
}

export async function generateMetadata({ params }: PageProps<"/[section]">): Promise<Metadata> {
  const { section } = await params;
  return { title: PLACEHOLDER_SECTIONS.find((s) => slugOf(s.href) === section)?.label };
}

export default async function Page({ params }: PageProps<"/[section]">) {
  const { section } = await params;
  const item = PLACEHOLDER_SECTIONS.find((s) => slugOf(s.href) === section);
  if (!item) notFound();
  return <SectionPlaceholder title={item.label} />;
}
