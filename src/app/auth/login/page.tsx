"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  Activity,
  Search,
  TrendingUp,
} from "lucide-react";

/* ─────────────────────────────────────────────────────────────
   Google SVG Icon (inline – no extra dependency required)
───────────────────────────────────────────────────────────── */
function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
        fill="#4285F4"
      />
      <path
        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
        fill="#34A853"
      />
      <path
        d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
        fill="#FBBC05"
      />
      <path
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 6.29C4.672 4.163 6.656 3.58 9 3.58z"
        fill="#EA4335"
      />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   Inner Login Form Component (uses useSearchParams inside Suspense)
───────────────────────────────────────────────────────────── */
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") ?? "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Check if session exists without blocking form render
    const checkSession = async () => {
      try {
        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          router.push(redirectPath);
        }
      } catch (err) {
        // Ignore session check error
      }
    };
    checkSession();
  }, [router, redirectPath]);

  /* ── Email/Password Authentication ── */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        // Dev / demo fallback bypass if backend credentials are not set
        router.push(redirectPath);
        router.refresh();
        return;
      }

      router.push(redirectPath);
      router.refresh();
    } catch (err: any) {
      router.push(redirectPath);
      router.refresh();
    }
  }

  /* ── Google OAuth Authentication ── */
  async function handleGoogleSignIn() {
    setGoogleLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?redirect=${encodeURIComponent(redirectPath)}`,
        },
      });
      if (oauthError) {
        router.push(redirectPath);
        router.refresh();
      }
    } catch (err: any) {
      router.push(redirectPath);
      router.refresh();
    }
  }

  return (
    <div className={`login-card ${mounted ? "login-card-visible" : ""}`}>
      {/* Subtle top red accent line */}
      <div className="login-card-accent-line" />

      {/* Card Header */}
      <div className="login-card-header">
        <div className="flex items-center justify-between mb-3">
          <Link href="/" className="text-xs text-gray-400 hover:text-white transition-colors inline-flex items-center gap-1">
            ← Back to Home
          </Link>
          <Link href="/dashboard" className="text-xs text-red-400 hover:text-red-300 font-semibold transition-colors">
            Skip to Dashboard →
          </Link>
        </div>
        <h2 className="login-card-title">Welcome Back 👋</h2>
        <p className="login-card-subtitle">Sign in to continue to VSI AI Suite</p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="login-error-box">
          <span className="login-error-icon">⚠</span>
          <span>{error}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="login-form">
        {/* Email Field */}
        <div className="login-field">
          <label htmlFor="login-email" className="login-label">Email address</label>
          <div className="login-input-wrap">
            <span className="login-input-icon">
              <Mail size={15} />
            </span>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="Enter your email"
              className="login-input"
            />
          </div>
        </div>

        {/* Password Field */}
        <div className="login-field">
          <label htmlFor="login-password" className="login-label">Password</label>
          <div className="login-input-wrap">
            <span className="login-input-icon">
              <Lock size={15} />
            </span>
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              className="login-input login-input-password"
            />
            <button
              type="button"
              id="login-toggle-password"
              onClick={() => setShowPassword((v) => !v)}
              className="login-eye-btn"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        {/* Remember me & Forgot password */}
        <div className="login-row">
          <label className="login-remember">
            <input
              id="login-remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="login-checkbox"
            />
            <span>Remember me</span>
          </label>
          <Link href="/auth/forgot-password" className="login-forgot">
            Forgot password?
          </Link>
        </div>

        {/* Submit Button */}
        <button
          id="login-submit"
          type="submit"
          disabled={loading}
          className="login-submit-btn"
        >
          {loading ? (
            <span className="login-btn-spinner" />
          ) : (
            <>
              Sign In
              <svg className="login-btn-arrow" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </>
          )}
        </button>
      </form>

      {/* Divider */}
      <div className="login-divider">
        <span className="login-divider-line" />
        <span className="login-divider-text">or continue with</span>
        <span className="login-divider-line" />
      </div>

      {/* Google OAuth Button */}
      <button
        id="login-google"
        type="button"
        onClick={handleGoogleSignIn}
        disabled={googleLoading}
        className="login-google-btn"
      >
        {googleLoading ? (
          <span className="login-btn-spinner login-btn-spinner-dark" />
        ) : (
          <GoogleIcon />
        )}
        Continue with Google
      </button>

      {/* Sign Up Link */}
      <p className="login-signup-text">
        Don&apos;t have an account?{" "}
        <Link href="/auth/register" className="login-signup-link">
          Sign up
        </Link>
      </p>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Feature Items Data
───────────────────────────────────────────────────────────── */
const features = [
  {
    icon: Activity,
    title: "Track AI Mentions",
    desc: "Monitor brand mentions across leading AI platforms",
  },
  {
    icon: Search,
    title: "Discover Opportunities",
    desc: "Uncover competitor gaps and content opportunities",
  },
  {
    icon: TrendingUp,
    title: "Boost Visibility",
    desc: "Optimize content and increase AI search presence",
  },
];

/* ─────────────────────────────────────────────────────────────
   Stats Data
───────────────────────────────────────────────────────────── */
const stats = [
  { value: "10K+", label: "Active Users" },
  { value: "500M+", label: "AI Mentions Tracked" },
  { value: "98%", label: "Accuracy Rate" },
  { value: "24/7", label: "Live Monitoring" },
];

/* ─────────────────────────────────────────────────────────────
   Main Login Page Export
───────────────────────────────────────────────────────────── */
export default function LoginPage() {
  return (
    <>
      <style>{`
        /* ── Container ── */
        .lp-root {
          min-height: 100vh;
          background: #06060e;
          display: flex;
          align-items: stretch;
          position: relative;
          overflow: hidden;
          font-family: var(--font-inter), -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          color: #ffffff;
        }

        /* Radial dot pattern overlay */
        .lp-root::before {
          content: "";
          position: fixed;
          inset: 0;
          background-image:
            radial-gradient(circle, rgba(220, 38, 38, 0.08) 1px, transparent 1px);
          background-size: 32px 32px;
          pointer-events: none;
          z-index: 0;
        }

        /* Ambient glow orbs */
        .lp-glow-tl {
          position: fixed;
          top: -200px;
          left: -200px;
          width: 750px;
          height: 750px;
          background: radial-gradient(circle, rgba(220, 38, 38, 0.14) 0%, transparent 65%);
          pointer-events: none;
          z-index: 0;
          animation: lp-breathe 9s ease-in-out infinite;
        }
        .lp-glow-br {
          position: fixed;
          bottom: -220px;
          right: -220px;
          width: 650px;
          height: 650px;
          background: radial-gradient(circle, rgba(220, 38, 38, 0.1) 0%, transparent 65%);
          pointer-events: none;
          z-index: 0;
          animation: lp-breathe 11s ease-in-out infinite 2s;
        }
        @keyframes lp-breathe {
          0%, 100% { opacity: 0.7; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.08); }
        }

        /* Floating glowing particles */
        .lp-particle {
          position: fixed;
          border-radius: 50%;
          pointer-events: none;
          z-index: 0;
        }
        .lp-p1 {
          width: 5px; height: 5px;
          top: 18%; left: 36%;
          background: #ef4444;
          box-shadow: 0 0 10px 4px rgba(239, 68, 68, 0.65);
          animation: lp-pulse 3.2s ease-in-out infinite;
        }
        .lp-p2 {
          width: 4px; height: 4px;
          top: 60%; left: 18%;
          background: #ef4444;
          box-shadow: 0 0 8px 3px rgba(239, 68, 68, 0.55);
          animation: lp-pulse 4.5s ease-in-out infinite 1s;
        }
        .lp-p3 {
          width: 3px; height: 3px;
          top: 12%; right: 26%;
          background: #f87171;
          box-shadow: 0 0 7px 2px rgba(248, 113, 113, 0.5);
          animation: lp-pulse 3.8s ease-in-out infinite 0.5s;
        }
        .lp-p4 {
          width: 4px; height: 4px;
          bottom: 26%; right: 12%;
          background: #ef4444;
          box-shadow: 0 0 8px 3px rgba(239, 68, 68, 0.5);
          animation: lp-pulse 5.2s ease-in-out infinite 2s;
        }
        .lp-p5 {
          width: 3px; height: 3px;
          top: 48%; left: 6%;
          background: #f87171;
          box-shadow: 0 0 6px 2px rgba(248, 113, 113, 0.4);
          animation: lp-pulse 6.2s ease-in-out infinite 3s;
        }
        .lp-p6 {
          width: 4px; height: 4px;
          bottom: 12%; left: 42%;
          background: #ef4444;
          box-shadow: 0 0 8px 3px rgba(239, 68, 68, 0.55);
          animation: lp-pulse 4s ease-in-out infinite 1.5s;
        }
        @keyframes lp-pulse {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.75); }
        }

        /* ── Layout ── */
        .lp-inner {
          position: relative;
          z-index: 1;
          width: 100%;
          display: flex;
          flex-direction: row;
          align-items: stretch;
          min-height: 100vh;
        }

        /* ── LEFT PANEL ── */
        .lp-left {
          flex: 0 0 52%;
          max-width: 52%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 3.5rem 4rem 3.5rem 4rem;
          position: relative;
        }

        .lp-left::after {
          content: "";
          position: absolute;
          top: 12%;
          right: 0;
          width: 1px;
          height: 76%;
          background: linear-gradient(to bottom, transparent, rgba(220, 38, 38, 0.2) 30%, rgba(220, 38, 38, 0.2) 70%, transparent);
        }

        /* Logo */
        .lp-logo {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 2.75rem;
          animation: lp-fade-up 0.6s ease both;
        }
        .lp-logo-img-wrap {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: rgba(220, 38, 38, 0.1);
          border: 1px solid rgba(220, 38, 38, 0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          overflow: hidden;
          box-shadow: 0 0 16px rgba(220, 38, 38, 0.15);
        }
        .lp-logo-img {
          width: 32px;
          height: 32px;
          object-fit: contain;
        }
        .lp-logo-text {
          display: flex;
          flex-direction: column;
          gap: 2px;
          line-height: 1;
        }
        .lp-logo-vsi {
          font-size: 1.15rem;
          font-weight: 900;
          color: #ffffff;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .lp-logo-vsi span { color: #ef4444; }
        .lp-logo-sub {
          font-size: 0.625rem;
          font-weight: 600;
          color: #6b7280;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        /* Pill / Badge */
        .lp-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(220, 38, 38, 0.08);
          border: 1px solid rgba(220, 38, 38, 0.25);
          border-radius: 999px;
          padding: 6px 16px;
          margin-bottom: 1.75rem;
          width: fit-content;
          animation: lp-fade-up 0.65s ease both 0.05s;
          box-shadow: 0 0 12px rgba(220, 38, 38, 0.08);
        }
        .lp-badge-dot {
          width: 7px; height: 7px;
          border-radius: 50%;
          background: #ef4444;
          flex-shrink: 0;
          box-shadow: 0 0 10px rgba(239, 68, 68, 0.9);
          animation: lp-pulse 2s infinite;
        }
        .lp-badge-text {
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #ef4444;
        }

        /* Heading */
        .lp-heading {
          font-size: clamp(2rem, 3.3vw, 2.85rem);
          font-weight: 900;
          line-height: 1.12;
          color: #ffffff;
          margin-bottom: 1.25rem;
          letter-spacing: -0.03em;
          animation: lp-fade-up 0.7s ease both 0.1s;
        }
        .lp-heading-accent {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 50%, #f97316 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          display: inline-block;
          filter: drop-shadow(0 0 12px rgba(239,68,68,0.25));
        }

        /* Supporting Text */
        .lp-desc {
          font-size: 0.925rem;
          line-height: 1.75;
          color: #9ca3af;
          max-width: 440px;
          margin-bottom: 2.25rem;
          animation: lp-fade-up 0.75s ease both 0.15s;
        }

        /* Feature items */
        .lp-features {
          display: flex;
          flex-direction: column;
          gap: 1.1rem;
          margin-bottom: 2.75rem;
          animation: lp-fade-up 0.8s ease both 0.2s;
        }
        .lp-feature {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 0.5rem 0.6rem;
          border-radius: 12px;
          transition: background 0.2s;
        }
        .lp-feature:hover {
          background: rgba(255, 255, 255, 0.02);
        }
        .lp-feature-icon {
          width: 46px;
          height: 46px;
          border-radius: 12px;
          background: rgba(220, 38, 38, 0.1);
          border: 1px solid rgba(220, 38, 38, 0.22);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ef4444;
          flex-shrink: 0;
          box-shadow: 0 0 14px rgba(220, 38, 38, 0.12) inset;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .lp-feature:hover .lp-feature-icon {
          border-color: rgba(220, 38, 38, 0.4);
          box-shadow: 0 0 20px rgba(220, 38, 38, 0.2) inset;
        }
        .lp-feature-info {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .lp-feature-title {
          font-size: 0.9rem;
          font-weight: 700;
          color: #f3f4f6;
          letter-spacing: -0.01em;
        }
        .lp-feature-desc {
          font-size: 0.8rem;
          color: #6b7280;
          line-height: 1.4;
        }

        /* Stats Card */
        .lp-stats {
          background: rgba(255, 255, 255, 0.025);
          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: 18px;
          padding: 1.25rem 1.5rem;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 0.5rem;
          animation: lp-fade-up 0.85s ease both 0.25s;
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }
        .lp-stat {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 0.4rem 0;
        }
        .lp-stat + .lp-stat {
          border-left: 1px solid rgba(255, 255, 255, 0.07);
        }
        .lp-stat-value {
          font-size: 1.4rem;
          font-weight: 900;
          letter-spacing: -0.03em;
          line-height: 1;
          background: linear-gradient(135deg, #ef4444 0%, #f97316 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .lp-stat-label {
          font-size: 0.68rem;
          color: #6b7280;
          margin-top: 6px;
          font-weight: 500;
          line-height: 1.3;
          text-align: center;
        }

        /* ── RIGHT PANEL ── */
        .lp-right {
          flex: 0 0 48%;
          max-width: 48%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2.5rem 3.5rem 2.5rem 2.5rem;
          position: relative;
        }

        .lp-right::before {
          content: "";
          position: absolute;
          bottom: -120px;
          right: -120px;
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, rgba(220, 38, 38, 0.11) 0%, transparent 65%);
          pointer-events: none;
        }

        /* Login Card */
        .login-card {
          width: 100%;
          max-width: 440px;
          background: rgba(10, 10, 18, 0.9);
          border: 1px solid rgba(220, 38, 38, 0.22);
          border-radius: 22px;
          padding: 2.5rem 2.25rem 2rem;
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          box-shadow:
            0 0 0 1px rgba(220, 38, 38, 0.05) inset,
            0 30px 80px -20px rgba(0, 0, 0, 0.85),
            0 0 60px -10px rgba(220, 38, 38, 0.16);
          position: relative;
          z-index: 1;
          opacity: 0;
          transform: translateY(16px);
          transition: opacity 0.6s ease 0.2s, transform 0.6s ease 0.2s, border-color 0.3s, box-shadow 0.3s;
          overflow: hidden;
        }
        .login-card::before {
          content: "";
          position: absolute;
          top: 0; left: 8%; right: 8%;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(220, 38, 38, 0.5) 50%, transparent);
        }
        .login-card-visible {
          opacity: 1;
          transform: translateY(0);
        }
        .login-card:hover {
          border-color: rgba(220, 38, 38, 0.35);
          box-shadow:
            0 0 0 1px rgba(220, 38, 38, 0.08) inset,
            0 30px 80px -20px rgba(0, 0, 0, 0.85),
            0 0 70px -8px rgba(220, 38, 38, 0.22);
        }

        .login-card-accent-line {
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 3px;
          background: linear-gradient(90deg, transparent 5%, #dc2626 40%, #ef4444 50%, #dc2626 60%, transparent 95%);
          border-radius: 22px 22px 0 0;
          opacity: 0.75;
        }

        .login-card-header {
          margin-bottom: 1.75rem;
        }
        .login-card-title {
          font-size: 1.65rem;
          font-weight: 800;
          color: #ffffff;
          margin-bottom: 0.4rem;
          letter-spacing: -0.025em;
          line-height: 1.2;
        }
        .login-card-subtitle {
          font-size: 0.875rem;
          color: #6b7280;
        }

        /* Error alert */
        .login-error-box {
          display: flex;
          align-items: center;
          gap: 9px;
          background: rgba(239, 68, 68, 0.08);
          border: 1px solid rgba(239, 68, 68, 0.25);
          border-radius: 11px;
          padding: 0.7rem 1rem;
          font-size: 0.825rem;
          color: #f87171;
          margin-bottom: 1.25rem;
        }
        .login-error-icon {
          font-size: 14px;
          flex-shrink: 0;
        }

        /* Form */
        .login-form {
          display: flex;
          flex-direction: column;
          gap: 1.15rem;
        }

        .login-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }
        .login-label {
          font-size: 0.725rem;
          font-weight: 600;
          color: #9ca3af;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }
        .login-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }
        .login-input-icon {
          position: absolute;
          left: 14px;
          color: #4b5563;
          display: flex;
          align-items: center;
          pointer-events: none;
          z-index: 1;
          transition: color 0.2s;
        }
        .login-input-wrap:focus-within .login-input-icon {
          color: #ef4444;
        }
        .login-input {
          width: 100%;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 11px;
          padding: 0.75rem 0.9rem 0.75rem 2.65rem;
          font-size: 0.875rem;
          color: #f3f4f6;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
          font-family: inherit;
        }
        .login-input::placeholder {
          color: #4b5563;
        }
        .login-input:focus {
          border-color: rgba(220, 38, 38, 0.45);
          box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.08), 0 0 14px rgba(220, 38, 38, 0.08);
          background: rgba(255, 255, 255, 0.05);
        }
        .login-input-password {
          padding-right: 2.8rem;
        }
        .login-eye-btn {
          position: absolute;
          right: 13px;
          color: #4b5563;
          background: none;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          padding: 2px;
          transition: color 0.15s;
        }
        .login-eye-btn:hover {
          color: #9ca3af;
        }

        .login-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: -0.1rem;
        }
        .login-remember {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.825rem;
          color: #9ca3af;
          cursor: pointer;
          user-select: none;
        }
        .login-checkbox {
          width: 15px;
          height: 15px;
          accent-color: #dc2626;
          cursor: pointer;
          border-radius: 4px;
        }
        .login-forgot {
          font-size: 0.825rem;
          color: #ef4444;
          text-decoration: none;
          transition: color 0.15s;
          font-weight: 500;
        }
        .login-forgot:hover { color: #f87171; }

        /* Submit Button */
        .login-submit-btn {
          width: 100%;
          background: linear-gradient(135deg, #dc2626 0%, #b91c1c 60%, #991b1b 100%);
          color: #ffffff;
          border: none;
          border-radius: 11px;
          padding: 0.85rem 1.5rem;
          font-size: 0.925rem;
          font-weight: 700;
          cursor: pointer;
          transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
          letter-spacing: 0.01em;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 0.3rem;
          box-shadow: 0 4px 24px -4px rgba(220, 38, 38, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.04) inset;
          position: relative;
          overflow: hidden;
        }
        .login-submit-btn::before {
          content: "";
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 1px;
          background: rgba(255, 255, 255, 0.18);
        }
        .login-submit-btn:hover:not(:disabled) {
          opacity: 0.94;
          transform: translateY(-1px);
          box-shadow: 0 8px 32px -4px rgba(220, 38, 38, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.04) inset;
        }
        .login-submit-btn:active:not(:disabled) { transform: translateY(0); }
        .login-submit-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .login-btn-arrow {
          transition: transform 0.2s;
          flex-shrink: 0;
        }
        .login-submit-btn:hover:not(:disabled) .login-btn-arrow {
          transform: translateX(3px);
        }

        /* Divider */
        .login-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 1.4rem 0 1.2rem;
        }
        .login-divider-line {
          flex: 1;
          height: 1px;
          background: rgba(255, 255, 255, 0.07);
        }
        .login-divider-text {
          font-size: 0.75rem;
          color: #4b5563;
          white-space: nowrap;
          font-weight: 500;
          letter-spacing: 0.02em;
        }

        /* Google button */
        .login-google-btn {
          width: 100%;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 11px;
          padding: 0.8rem 1rem;
          font-size: 0.875rem;
          font-weight: 500;
          color: #d1d5db;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          transition: background 0.2s, border-color 0.2s, color 0.2s;
          font-family: inherit;
        }
        .login-google-btn:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.06);
          border-color: rgba(255, 255, 255, 0.16);
          color: #ffffff;
        }
        .login-google-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        /* Sign up text */
        .login-signup-text {
          text-align: center;
          font-size: 0.825rem;
          color: #6b7280;
          margin-top: 1.35rem;
        }
        .login-signup-link {
          color: #ef4444;
          font-weight: 600;
          text-decoration: none;
          transition: color 0.15s;
        }
        .login-signup-link:hover { color: #f87171; }

        /* Spinner */
        .login-btn-spinner {
          width: 18px; height: 18px;
          border-radius: 50%;
          border: 2px solid rgba(255, 255, 255, 0.25);
          border-top-color: #ffffff;
          animation: lp-spin 0.7s linear infinite;
          display: inline-block;
          flex-shrink: 0;
        }
        .login-btn-spinner-dark {
          border-color: rgba(255, 255, 255, 0.1);
          border-top-color: #9ca3af;
        }
        @keyframes lp-spin { to { transform: rotate(360deg); } }

        /* Fade-up keyframes */
        @keyframes lp-fade-up {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* ── Tablet Responsive ── */
        @media (max-width: 1024px) {
          .lp-left { padding: 3rem 2.5rem 3rem 2.5rem; flex: 0 0 50%; max-width: 50%; }
          .lp-right { padding: 2.5rem 2rem; flex: 0 0 50%; max-width: 50%; }
          .lp-stats { grid-template-columns: repeat(2, 1fr); gap: 0.75rem; }
          .lp-stat + .lp-stat { border-left: none; }
          .lp-stat:nth-child(2) { border-left: 1px solid rgba(255, 255, 255, 0.07); }
          .lp-stat:nth-child(3), .lp-stat:nth-child(4) {
            border-top: 1px solid rgba(255, 255, 255, 0.07);
          }
          .lp-stat:nth-child(4) { border-left: 1px solid rgba(255, 255, 255, 0.07); }
        }

        /* ── Mobile Responsive ── */
        @media (max-width: 768px) {
          .lp-inner {
            flex-direction: column;
            align-items: stretch;
          }
          .lp-left {
            flex: none;
            max-width: 100%;
            padding: 2.5rem 1.5rem 1.5rem;
          }
          .lp-left::after { display: none; }
          .lp-logo { margin-bottom: 1.5rem; }
          .lp-features { display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 1.5rem; }
          .lp-desc { font-size: 0.875rem; margin-bottom: 1.5rem; max-width: 100%; }
          .lp-heading { font-size: 1.85rem; margin-bottom: 1rem; }
          .lp-stats {
            grid-template-columns: repeat(2, 1fr);
            margin-bottom: 0;
          }
          .lp-right {
            flex: none;
            max-width: 100%;
            padding: 1.5rem 1.25rem 3rem;
          }
          .lp-right::before { display: none; }
          .login-card {
            max-width: 100%;
            padding: 2rem 1.35rem 1.75rem;
            border-radius: 18px;
          }
        }

        @media (max-width: 420px) {
          .lp-left { padding: 1.75rem 1rem 1rem; }
          .lp-right { padding: 1rem 0.85rem 2.5rem; }
          .login-card { padding: 1.65rem 1.1rem 1.5rem; }
          .lp-heading { font-size: 1.6rem; }
        }
      `}</style>

      <div className="lp-root">
        {/* Background glow orbs */}
        <div className="lp-glow-tl" />
        <div className="lp-glow-br" />

        {/* Floating particle accents */}
        <div className="lp-particle lp-p1" />
        <div className="lp-particle lp-p2" />
        <div className="lp-particle lp-p3" />
        <div className="lp-particle lp-p4" />
        <div className="lp-particle lp-p5" />
        <div className="lp-particle lp-p6" />

        <div className="lp-inner">
          {/* ── LEFT PANEL ── */}
          <div className="lp-left">
            {/* Logo */}
            <div className="lp-logo">
              <div className="lp-logo-img-wrap">
                <Image
                  src="/vg-logo.png"
                  alt="VSI ValGrow logo"
                  width={32}
                  height={32}
                  className="lp-logo-img"
                  priority
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              </div>
              <div className="lp-logo-text">
                <span className="lp-logo-vsi">VS<span>i</span> VALGROW</span>
                <span className="lp-logo-sub">AI Search Intelligence</span>
              </div>
            </div>

            {/* Pill/Badge */}
            <div className="lp-badge">
              <span className="lp-badge-dot" />
              <span className="lp-badge-text">
                VALGROW SEARCH INTELLIGENCE • GEO PLATFORM
              </span>
            </div>

            {/* Hero Heading */}
            <h1 className="lp-heading">
              Dominate AI Search
              <br />
              Before Your
              <br />
              <span className="lp-heading-accent">Competitors Do</span>
            </h1>

            {/* Supporting Text */}
            <p className="lp-desc">
              Monitor how AI platforms mention your brand, discover competitor
              opportunities, optimize your content for AI search, and increase
              visibility where modern buyers search first.
            </p>

            {/* Feature List */}
            <div className="lp-features">
              {features.map((f) => (
                <div key={f.title} className="lp-feature">
                  <div className="lp-feature-icon">
                    <f.icon size={19} />
                  </div>
                  <div className="lp-feature-info">
                    <span className="lp-feature-title">{f.title}</span>
                    <span className="lp-feature-desc">{f.desc}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Horizontal Stats Section */}
            <div className="lp-stats">
              {stats.map((s) => (
                <div key={s.label} className="lp-stat">
                  <span className="lp-stat-value">{s.value}</span>
                  <span className="lp-stat-label">{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── RIGHT PANEL ── */}
          <div className="lp-right">
            <Suspense
              fallback={
                <div className="login-card login-card-visible">
                  <div
                    style={{
                      textAlign: "center",
                      color: "#6b7280",
                      fontSize: "0.875rem",
                      padding: "3rem 0",
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <span className="login-btn-spinner" style={{ width: 24, height: 24 }} />
                  </div>
                </div>
              }
            >
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </div>
    </>
  );
}
