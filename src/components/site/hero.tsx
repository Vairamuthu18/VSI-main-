"use client";

import { motion } from "framer-motion";
import { Counter, CTAButtons, Reveal } from "./primitives";

const metrics = [
  { label: "AI Visibility Score", value: 74.2, suffix: "", decimals: 1 },
  { label: "Brand Mentions", value: 1284, suffix: "" },
  { label: "Citations Won", value: 396, suffix: "" },
  { label: "Search Coverage", value: 68, suffix: "%" },
];

const engines = [
  { name: "ChatGPT", share: 82 },
  { name: "AI Overviews", share: 64 },
  { name: "Perplexity", share: 51 },
  { name: "Gemini", share: 43 },
  { name: "Claude", share: 37 },
];

function Aurora() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 grid-lines opacity-40" />
      {/* Central dark-red radial glow behind hero */}
      <motion.div
        className="absolute -top-32 left-1/2 h-[600px] w-[950px] -translate-x-1/2 rounded-full blur-[150px]"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 45, 45, 0.28) 0%, rgba(127, 29, 29, 0.15) 45%, transparent 70%)",
        }}
        animate={{ opacity: [0.4, 0.7, 0.4], scale: [1, 1.05, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-10 right-[10%] h-[380px] w-[380px] rounded-full blur-[140px]"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 45, 45, 0.2) 0%, rgba(37, 11, 11, 0.3) 60%, transparent 80%)",
        }}
        animate={{ opacity: [0.25, 0.5, 0.25], y: [0, -20, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* Subtle scattered red glowing dots */}
      {Array.from({ length: 18 }).map((_, i) => (
        <motion.span
          key={i}
          className="absolute h-[2px] w-[2px] rounded-full bg-[#FF2D2D]"
          style={{
            left: `${(i * 41) % 100}%`,
            top: `${(i * 47) % 100}%`,
            boxShadow: "0 0 10px 3px rgba(255, 45, 45, 0.6)",
          }}
          animate={{ opacity: [0.1, 0.85, 0.1], y: [0, -50, -100] }}
          transition={{
            duration: 7 + (i % 4) * 2,
            repeat: Infinity,
            delay: i * 0.5,
            ease: "easeInOut",
          }}
        />
      ))}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#080707] to-transparent" />
    </div>
  );
}

function DashboardMock() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotateX: 6 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="relative mx-auto mt-16 w-full max-w-5xl"
      style={{ perspective: 1200 }}
    >
      <div
        className="rounded-2xl bg-[#100C0C] border border-[rgba(255,45,45,0.35)] p-1.5 shadow-[0_0_50px_rgba(255,45,45,0.18)]"
      >
        <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.08)] bg-[#0D0909] px-5 py-3.5 rounded-t-xl">
          <div className="flex gap-2">
            <span className="h-3 w-3 rounded-full bg-[#FF3B3B]/80" />
            <span className="h-3 w-3 rounded-full bg-[#F59E0B]/80" />
            <span className="h-3 w-3 rounded-full bg-[#22C55E]/80" />
          </div>
          <span className="font-mono text-xs font-bold text-[#A1A1AA] tracking-wider uppercase">
            VSI://ANSWER-INTELLIGENCE · LIVE
          </span>
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF2D2D] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#FF2D2D]"></span>
          </span>
        </div>

        <div className="grid gap-px bg-[rgba(255,255,255,0.06)] sm:grid-cols-4">
          {metrics.map((m, i) => (
            <div key={m.label} className="bg-[#100C0C] p-5 transition-colors hover:bg-[#151010]">
              <p className="font-mono text-[11px] font-bold text-[#71717A] uppercase tracking-wider">{m.label}</p>
              <p className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white">
                <Counter to={m.value} suffix={m.suffix} decimals={m.decimals ?? 0} />
              </p>
              <div className="mt-3 h-1.5 w-full bg-[#151010] rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#FF3B3B] to-[#FF2D2D] rounded-full shadow-[0_0_8px_#FF2D2D]"
                  initial={{ width: 0 }}
                  animate={{ width: `${45 + i * 13}%` }}
                  transition={{ duration: 1.4, delay: 0.8 + i * 0.15 }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-px bg-[rgba(255,255,255,0.06)] md:grid-cols-[1.4fr_1fr]">
          <div className="bg-[#100C0C] p-6">
            <p className="font-mono text-[11px] font-bold text-[#71717A] uppercase tracking-wider">Citation share by engine</p>
            <div className="mt-5 space-y-3.5">
              {engines.map((e, i) => (
                <div key={e.name} className="flex items-center gap-3">
                  <span className="w-28 font-mono text-xs font-semibold text-[#A1A1AA]">{e.name}</span>
                  <div className="h-2 flex-1 bg-[#151010] rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: "linear-gradient(90deg, #FF3B3B, #FF2D2D, #7F1D1D)" }}
                      initial={{ width: 0 }}
                      animate={{ width: `${e.share}%` }}
                      transition={{ duration: 1.2, delay: 1 + i * 0.12 }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-xs font-bold text-white">{e.share}%</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-[#100C0C] p-6">
            <p className="font-mono text-[11px] font-bold text-[#71717A] uppercase tracking-wider">Visibility trend · 90d</p>
            <svg viewBox="0 0 200 90" className="mt-4 h-28 w-full" aria-hidden>
              <motion.path
                d="M0 74 L25 66 L50 70 L75 52 L100 46 L125 50 L150 30 L175 24 L200 12"
                fill="none"
                stroke="#FF2D2D"
                strokeWidth="2"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2, delay: 1.1, ease: "easeInOut" }}
              />
              <motion.path
                d="M0 74 L25 66 L50 70 L75 52 L100 46 L125 50 L150 30 L175 24 L200 12 L200 90 L0 90 Z"
                fill="rgba(255, 45, 45, 0.15)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1.4, delay: 2 }}
              />
            </svg>
            <p className="font-mono text-xs text-[#A1A1AA] mt-2">
              <span className="text-[#FF2D2D] font-bold">+38.4%</span> answer presence vs. last quarter
            </p>
          </div>
        </div>
      </div>

      <motion.div
        className="absolute -left-20 top-1/2 hidden rounded-xl bg-[#151010] border border-[rgba(255,45,45,0.3)] p-4 shadow-xl xl:block"
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <p className="font-mono text-[10px] font-bold text-[#71717A] uppercase">Competitor Rankings</p>
        <p className="mt-1 font-display text-2xl font-black text-white">
          #<Counter to={2} /> <span className="text-[#FF2D2D] text-sm font-bold ml-1">▲ 3</span>
        </p>
      </motion.div>
      <motion.div
        className="absolute -right-20 bottom-16 hidden rounded-xl bg-[#151010] border border-[rgba(255,45,45,0.3)] p-4 shadow-xl xl:block"
        animate={{ y: [0, 14, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      >
        <p className="font-mono text-[10px] font-bold text-[#71717A] uppercase">Prompts tracked</p>
        <p className="mt-1 font-display text-2xl font-black text-white">
          <Counter to={4820} />
        </p>
      </motion.div>
    </motion.div>
  );
}

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden px-6 pb-28 pt-36">
      <Aurora />
      <div className="relative mx-auto max-w-5xl text-center">
        {/* Top pill badge */}
        <Reveal>
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[rgba(255,45,45,0.35)] bg-[#100C0C]/80 px-4 py-1.5 backdrop-blur-md shadow-[0_0_15px_rgba(255,45,45,0.15)]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF2D2D] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF2D2D]"></span>
            </span>
            <span className="font-mono text-xs font-semibold text-[#FFFFFF] tracking-wide">
              ValGrow Search Intelligence · GEO Platform
            </span>
          </div>
        </Reveal>

        {/* Large bold hero heading */}
        <Reveal delay={0.08}>
          <h1 className="mx-auto mt-8 max-w-4xl font-display text-5xl font-extrabold leading-[0.98] tracking-[-0.04em] sm:text-6xl md:text-7xl lg:text-[84px] text-white">
            Dominate AI Search Before{" "}
            <span className="bg-gradient-to-r from-[#FF3B3B] via-[#FF2D2D] to-[#7F1D1D] bg-clip-text text-transparent">
              Your Competitors Do
            </span>
          </h1>
        </Reveal>

        {/* Hero description paragraph */}
        <Reveal delay={0.16}>
          <p className="mx-auto mt-7 max-w-[720px] text-lg leading-[1.6] text-[#A1A1AA] sm:text-[20px]">
            Monitor how AI platforms mention your brand, discover competitor opportunities, optimize
            your content for AI search, and increase visibility where modern buyers search first.
          </p>
        </Reveal>

        {/* CTA Buttons */}
        <Reveal delay={0.24} className="mt-10">
          <CTAButtons align="center" />
        </Reveal>

        {/* Trust text */}
        <Reveal delay={0.3}>
          <p className="mt-5 font-mono text-sm font-medium text-[#8F8F94]">
            No credit card · Full engine coverage in 24 hours
          </p>
        </Reveal>
      </div>
      <DashboardMock />
    </section>
  );
}

const logos = [
  "NORTHWIND",
  "CHECKOUT.IO",
  "LUMEN LABS",
  "ARCADIA",
  "HELIOGRAPH",
  "SABER FINANCE",
  "ORBIT HEALTH",
  "VERTEX GCC",
];

export function TrustedBy() {
  return (
    <section className="relative border-y border-border py-10">
      <p className="mb-6 text-center label-mono text-muted-foreground">
        Trusted by modern marketing teams and growth companies
      </p>
      <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
        <div className="marquee-track flex w-max gap-16 pr-16">
          {[...logos, ...logos].map((l, i) => (
            <span
              key={`${l}-${i}`}
              className="font-display text-lg font-semibold tracking-[-0.03em] text-muted-foreground/60"
            >
              {l}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
