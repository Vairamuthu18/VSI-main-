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
    <div className="relative min-h-screen bg-background text-foreground selection:bg-signal/30 selection:text-white">
      <CursorGlow />
      <Nav />
      <main className="relative z-10">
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
