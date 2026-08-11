"use client";

import React, { useState } from "react";
import {
 Settings, User, Moon, Sun, Shield, Bell, Save, CheckCircle2, Building2
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

export default function SettingsPage() {
 const { theme, setTheme } = useTheme();
 const [agencyName, setAgencyName] = useState("ValGrow Intelligence");
 const [contactEmail, setContactEmail] = useState("agency@valgrow.com");
 const [saved, setSaved] = useState(false);

 const handleSaveSettings = (e: React.FormEvent) => {
 e.preventDefault();
 setSaved(true);
 setTimeout(() => setSaved(false), 3000);
 };

  return (
    <div className="p-4 sm:p-8 space-y-8 max-w-[1200px] mx-auto font-sans bg-background text-foreground min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-border">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-burgundy border border-[#FF2D2D]/40 flex items-center justify-center shadow-[0_0_15px_rgba(255,45,45,0.25)] shrink-0">
            <Settings className="text-[#FF2D2D]" size={22} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
              Account & Platform Settings
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 font-medium">
              Manage your theme appearance, agency branding, and security credentials.
            </p>
          </div>
        </div>
      </div>

      {saved && (
        <div className="rounded-xl bg-[#22C55E]/10 border border-[#22C55E]/30 p-4 flex items-center gap-2.5 text-[#22C55E] text-xs font-bold shadow-md">
          <CheckCircle2 size={16} />
          <span>Settings successfully updated!</span>
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="space-y-8">
        {/* Appearance & Theme Section */}
        <div className="bg-card rounded-xl border border-border p-6 sm:p-7 shadow-[0_8px_30px_rgba(0,0,0,0.12)] space-y-5">
          <div className="flex items-center justify-between border-b border-border pb-4 flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-burgundy border border-[#FF2D2D]/40 text-[#FF2D2D]">
                <Sun size={20} />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-foreground leading-tight">Interface Theme</h2>
                <p className="text-xs text-muted-foreground mt-0.5 font-medium">
                  Select your visual appearance preference across SearchIntel
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold px-3 py-1 rounded-md bg-muted-bg border border-border text-muted-foreground uppercase tracking-wider font-mono">
              {theme.toUpperCase()} MODE
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
            {/* Light Option */}
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`group relative p-5 rounded-xl border text-left flex flex-col justify-between transition-all duration-200 cursor-pointer ${
                theme === "light"
                  ? "bg-[#FF2D2D] border-[#FF2D2D] text-white shadow-[0_0_20px_rgba(255,45,45,0.35)] ring-2 ring-[#FF2D2D]/40 scale-[1.01]"
                  : "bg-muted-bg border-border text-muted-foreground hover:border-[#FF2D2D]/40 hover:text-foreground"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2.5 rounded-lg ${theme === "light" ? "bg-white/20 text-white" : "bg-card border border-border text-[#FF2D2D]"}`}>
                  <Sun size={22} />
                </div>
                {theme === "light" && (
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-white/20 text-white tracking-wider">
                    Active
                  </span>
                )}
              </div>
              <div>
                <h3 className="text-sm font-extrabold tracking-tight">Light Mode</h3>
                <p className={`text-xs mt-0.5 font-medium ${theme === "light" ? "text-white/90" : "text-muted-foreground"}`}>
                  Clean light background interface
                </p>
              </div>
            </button>

            {/* Dark Option */}
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`group relative p-5 rounded-xl border text-left flex flex-col justify-between transition-all duration-200 cursor-pointer ${
                theme === "dark"
                  ? "bg-[#FF2D2D] border-[#FF2D2D] text-white shadow-[0_0_20px_rgba(255,45,45,0.35)] ring-2 ring-[#FF2D2D]/40 scale-[1.01]"
                  : "bg-muted-bg border-border text-muted-foreground hover:border-[#FF2D2D]/40 hover:text-foreground"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2.5 rounded-lg ${theme === "dark" ? "bg-white/20 text-white" : "bg-card border border-border text-[#FF2D2D]"}`}>
                  <Moon size={22} />
                </div>
                {theme === "dark" && (
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-white/20 text-white tracking-wider">
                    Active
                  </span>
                )}
              </div>
              <div>
                <h3 className="text-sm font-extrabold tracking-tight">Dark Mode</h3>
                <p className={`text-xs mt-0.5 font-medium ${theme === "dark" ? "text-white/90" : "text-muted-foreground"}`}>
                  Sleek dark background interface
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Agency Profile & Branding */}
        <div className="bg-card rounded-xl border border-border p-6 shadow-[0_8px_30px_rgba(0,0,0,0.12)] space-y-5">
          <div className="flex items-center gap-3 border-b border-border pb-4">
            <div className="p-2 rounded-lg bg-burgundy border border-[#FF2D2D]/40 text-[#FF2D2D]">
              <Building2 size={18} />
            </div>
            <h2 className="text-base font-extrabold text-foreground">Agency Profile</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                Agency Display Name
              </label>
              <input
                type="text"
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                className="w-full rounded-lg border border-border bg-input-bg px-4 py-3 text-xs text-foreground focus:outline-none focus:border-[#FF2D2D] focus:ring-2 focus:ring-[#FF2D2D]/20 transition-all font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                Primary Contact Email
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full rounded-lg border border-border bg-input-bg px-4 py-3 text-xs text-foreground focus:outline-none focus:border-[#FF2D2D] focus:ring-2 focus:ring-[#FF2D2D]/20 transition-all font-mono"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="flex items-center gap-2 rounded-lg bg-[#FF2D2D] hover:bg-[#FF3B3B] text-white px-6 py-3 text-xs font-bold shadow-[0_0_20px_rgba(255,45,45,0.35)] hover:shadow-[0_0_30px_rgba(255,45,45,0.55)] transition-all hover:-translate-y-0.5 cursor-pointer"
        >
          <Save size={16} />
          <span>Save Preferences</span>
        </button>
      </form>
    </div>
  );
}
