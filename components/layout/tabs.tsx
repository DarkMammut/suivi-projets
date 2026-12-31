"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

export function Tabs({ base, tabs }: { base: string; tabs: { segment: string | null; label: string }[] }) {
  const current = useSelectedLayoutSegment();

  return (
    <nav className="flex flex-wrap gap-6 border-b border-line">
      {tabs.map((tab) => (
        <Link
          key={tab.label}
          href={tab.segment ? `${base}/${tab.segment}` : base}
          aria-current={current === tab.segment ? "page" : undefined}
          className="-mb-px border-b-2 border-transparent pb-2 text-sm text-muted aria-[current=page]:border-brand-dark aria-[current=page]:font-bold aria-[current=page]:text-brand-dark"
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
