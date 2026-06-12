"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RadarIcon, UploadIcon } from "./icons";

const LINKS = [
  { label: "Overview", href: "/" },
  { label: "Analysis History", href: "/analyses" },
];

export default function TopNav() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-950/70 backdrop-blur-xl">
      <nav className="container-page flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-[0_8px_24px_-8px_rgba(79,70,229,0.9)]">
            <RadarIcon className="h-5 w-5" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-white">
            API PoC Lab
          </span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive(l.href)
                    ? "bg-white/10 text-white"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <Link href="/#demo" className="btn-primary !px-4 !py-2">
          <UploadIcon className="h-4 w-4" />
          Upload JSON
        </Link>
      </nav>
    </header>
  );
}
