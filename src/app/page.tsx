"use client";

import { Nav } from "@/components/site/nav";
import { Hero, TrustedBy } from "@/components/site/hero";
import {
  Problem,
  Features,
  DashboardShowcase,
  WhyAndWorkflow,
  Testimonials,
  Integrations,
  Pricing,
  FAQ,
  FinalCTA,
} from "@/components/site/sections";
import { Footer } from "@/components/site/footer";
import { CursorGlow } from "@/components/site/primitives";

export default function Home() {
  return (
    <div className="dark bg-[#080707] text-white relative min-h-screen selection:bg-[#FF2D2D]/30 selection:text-white font-sans">
      <CursorGlow />
      <Nav />
      <main className="relative z-10 bg-[#080707] text-white">
        <Hero />
        <TrustedBy />
        <Problem />
        <Features />
        <DashboardShowcase />
        <WhyAndWorkflow />
        <Testimonials />
        <Integrations />
        <Pricing />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
