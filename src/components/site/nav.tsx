"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "./primitives";
import { cn } from "@/lib/utils";

const links = [
  { label: "Problem", href: "#problem" },
  { label: "Platform", href: "#features" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 h-[76px] transition-all duration-300 flex items-center",
        scrolled
          ? "bg-[#080707]/90 backdrop-blur-md border-b border-[rgba(255,255,255,0.10)] shadow-2xl"
          : "bg-[#080707]/40 backdrop-blur-sm border-b border-[rgba(255,255,255,0.05)]",
      )}
    >
      <nav className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 group">
          <Logo />
          <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-[#FF2D2D] bg-[#250B0B] border border-[#FF2D2D]/30 shadow-[0_0_10px_rgba(255,45,45,0.2)]">
            PRO
          </span>
        </Link>
        
        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            l.href.startsWith("/") ? (
              <Link
                key={l.href}
                href={l.href}
                className="text-sm font-semibold text-[#FF2D2D] hover:text-[#FF3B3B] transition-colors"
              >
                {l.label}
              </Link>
            ) : (
              <a
                key={l.href}
                href={l.href}
                className="text-sm font-medium text-[#A1A1AA] hover:text-white transition-colors"
              >
                {l.label}
              </a>
            )
          ))}
        </div>
        
        <div className="flex items-center gap-5">
          <Link
            href="/auth/login"
            className="text-sm font-medium text-[#A1A1AA] hover:text-white transition-colors hidden sm:inline-flex"
          >
            Log In
          </Link>
          <Link
            href="/auth/login"
            className="h-[46px] px-6 rounded-lg bg-[#FF2D2D] hover:bg-[#FF3B3B] text-white text-sm font-semibold flex items-center justify-center transition-all duration-200 shadow-[0_0_20px_rgba(255,45,45,0.3)] hover:shadow-[0_0_30px_rgba(255,45,45,0.5)] hover:-translate-y-0.5 active:translate-y-0"
          >
            Start Free Trial
          </Link>
        </div>
      </nav>
    </header>
  );
}
