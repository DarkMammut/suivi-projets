"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/icons";

export type NavLink = { href: string; label: string; icon: IconName; exact?: boolean };

type Props = { label: string; links: NavLink[] };

export function MainNav(props: Props) {
  return <NavList {...props} pathname={usePathname()} />;
}

/** Sans `usePathname`, pour servir aussi de fallback prérendu. */
export function NavList({ label, links, pathname }: Props & { pathname?: string }) {
  return (
    <nav className="flex flex-wrap gap-1 md:flex-col" aria-label={label}>
      {links.map((link) => {
        const active = link.exact ? pathname === link.href : pathname?.startsWith(link.href);
        return (
          <Link key={link.href} className="nav-link" href={link.href} aria-current={active ? "page" : undefined}>
            <Icon name={link.icon} />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
