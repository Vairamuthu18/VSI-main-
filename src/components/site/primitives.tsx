"use client";

import { motion, useInView, useMotionValue, useSpring, animate } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionLabel({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <div className="flex items-center gap-3 label-mono text-signal">
      <span className="inline-block h-1.5 w-1.5 bg-signal node-pulse" />
      <span>{children}</span>
      {id ? <span className="text-muted-foreground">{id}</span> : null}
    </div>
  );
}

export function Counter({
  to,
  suffix = "",
  prefix = "",
  decimals = 0,
}: {
  to: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setValue(v),
    });
    return () => controls.stop();
  }, [inView, to]);

  return (
    <span ref={ref}>
      {prefix}
      {value.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
}

/** Mouse-follow glow layered behind page content. */
export function CursorGlow() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 60, damping: 20 });
  const sy = useSpring(y, { stiffness: 60, damping: 20 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [x, y]);

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed z-0 hidden h-[550px] w-[550px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-[130px] md:block"
      style={{
        left: sx,
        top: sy,
        background:
          "radial-gradient(circle, rgba(255, 45, 45, 0.45) 0%, rgba(37, 11, 11, 0.2) 50%, transparent 70%)",
      }}
    />
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-xl bg-[#100C0C] border border-[rgba(255,255,255,0.08)] shadow-[0_8px_30px_rgba(0,0,0,0.8)] transition-all duration-200 hover:border-[rgba(255,45,45,0.35)] hover:shadow-[0_0_25px_rgba(255,45,45,0.15)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function CTAButtons({ align = "start" }: { align?: "start" | "center" }) {
  return (
    <div className={cn("flex flex-wrap gap-4 items-center", align === "center" && "justify-center")}>
      <Link
        href="/auth/login"
        className="h-[52px] px-7 rounded-lg bg-[#FF2D2D] hover:bg-[#FF3B3B] text-white text-base font-semibold flex items-center justify-center transition-all duration-200 shadow-[0_0_25px_rgba(255,45,45,0.35)] hover:shadow-[0_0_40px_rgba(255,45,45,0.6)] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
      >
        Start Free Trial
      </Link>
      <Link
        href="/dashboard"
        className="h-[52px] px-7 rounded-lg border border-[rgba(255,45,45,0.4)] hover:border-[#FF2D2D] bg-[#250B0B]/30 hover:bg-[#FF2D2D] text-[#FF2D2D] hover:text-white text-base font-semibold flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
      >
        Launch Dashboard →
      </Link>
    </div>
  );
}

export function Logo({ className }: { className?: string }) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <span className={cn("inline-flex items-center gap-2", className)}>
        <span className="font-display text-xl font-extrabold tracking-[-0.06em] uppercase text-white">VSI</span>
        <span className="label-mono text-muted-foreground uppercase">ValGrow</span>
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Image
        src="/vg-logo.png"
        alt="ValGrow Search Intelligence logo"
        width={40}
        height={40}
        className="block h-[38px] w-auto sm:h-[40px] md:h-[48px] object-contain"
        onError={() => setHasError(true)}
      />
      <span className="inline-flex flex-col gap-0 leading-tight">
        <span className="font-display text-sm font-extrabold tracking-[-0.06em] uppercase text-white">VSI</span>
        <span className="label-mono text-[11px] uppercase text-muted-foreground -mt-0.5">ValGrow</span>
      </span>
    </span>
  );
}
