"use client";

import { useState } from "react";
import {
  Settings, Palette, Mail, FileText, Globe, Save,
  Building2, Check, Upload, Shield,
  Bell, CreditCard, ChevronRight, Zap, Link2
} from "lucide-react";

const SECTIONS = [
  { id: "branding", label: "Agency Branding", icon: Palette, desc: "Logo, colors & display name" },
  { id: "account", label: "Account", icon: Building2, desc: "Plan & agency details" },
  { id: "notifications", label: "Notifications", icon: Bell, desc: "Alert preferences" },
  { id: "email", label: "Email & Reports", icon: Mail, desc: "Report sending settings" },
  { id: "billing", label: "Billing", icon: CreditCard, desc: "Plan and usage" },
];

export default function AgencySettingsPage() {
  const [activeSection, setActiveSection] = useState("branding");
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    legal_name: "ValGrow Digital",
    display_name: "ValGrow Digital",
    logo_url: "",
    primary_color: "#FF4500",
    support_email: "support@valgrow.com",
    report_footer: "© 2025 ValGrow Digital. All rights reserved.",
    notif_email: true,
    notif_weekly: true,
    notif_tasks: false,
  });

  const update = (key: string, val: string | boolean) => setForm(f => ({ ...f, [key]: val }));

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const activeInfo = SECTIONS.find(s => s.id === activeSection);

  return (
    <div className="min-h-[calc(100vh-60px)] bg-[#080707] p-3 sm:p-6 font-sans text-white">
      <div className="max-w-[1400px] mx-auto bg-[#100C0C] rounded-2xl p-6 lg:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.8)] border border-[rgba(255,255,255,0.10)] min-h-[calc(100vh-108px)]">

        {/* Header */}
        <div className="flex items-center gap-3.5 mb-8 border-b border-[rgba(255,255,255,0.10)] pb-6">
          <div className="w-10 h-10 rounded-xl bg-[#250B0B] border border-[#FF2D2D]/40 flex items-center justify-center text-[#FF2D2D] shadow-[0_0_15px_rgba(255,45,45,0.25)] shrink-0">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Agency & Platform Settings</h1>
            <p className="text-xs sm:text-sm text-[#A1A1AA] mt-0.5 font-medium">Manage your agency branding, integrations, and preferences</p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">

          {/* Left Navigation Tabs */}
          <nav className="lg:w-64 shrink-0">
            <div className="bg-[#0D0909] border border-[rgba(255,255,255,0.10)] rounded-xl p-2 space-y-1.5 shadow-md">
              {SECTIONS.map(({ id, label, icon: Icon, desc }) => (
                <button
                  key={id}
                  onClick={() => setActiveSection(id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-xs transition-all text-left group cursor-pointer ${
                    activeSection === id
                      ? "bg-[#FF2D2D] text-white font-extrabold shadow-[0_0_15px_rgba(255,45,45,0.3)]"
                      : "text-[#A1A1AA] hover:text-white hover:bg-[#151010]"
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${activeSection === id ? "text-white" : "text-[#71717A] group-hover:text-white"}`} />
                  <div className="min-w-0 flex-1">
                    <p className="font-extrabold leading-none">{label}</p>
                    <p className={`text-[11px] mt-1 leading-none ${activeSection === id ? "text-white/90 font-medium" : "text-[#71717A]"}`}>{desc}</p>
                  </div>
                  {activeSection === id && <ChevronRight className="w-3.5 h-3.5 text-white shrink-0" />}
                </button>
              ))}
            </div>
          </nav>

          {/* Content Panel */}
          <div className="flex-1">
            <div className="bg-[#100C0C] border border-[rgba(255,255,255,0.10)] rounded-xl p-6 lg:p-8 space-y-6 h-full shadow-[0_8px_30px_rgba(0,0,0,0.8)]">

              {/* Section title */}
              <div className="pb-4 border-b border-[rgba(255,255,255,0.08)]">
                <h2 className="text-lg font-extrabold text-white">{activeInfo?.label}</h2>
                <p className="text-xs text-[#A1A1AA] mt-0.5">{activeInfo?.desc}</p>
              </div>

              {/* ── BRANDING ── */}
              {activeSection === "branding" && (
                <div className="space-y-6">
                  {/* Logo */}
                  <div>
                    <label className="block text-xs font-bold text-[#71717A] mb-3 uppercase tracking-wider">Logo</label>
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-20 rounded-xl bg-[#0D0909] border border-[rgba(255,255,255,0.10)] flex items-center justify-center">
                        <span className="text-3xl font-black text-[#FF2D2D]">V</span>
                      </div>
                      <div className="space-y-2">
                        <button className="flex items-center gap-2 bg-[#0D0909] border border-[rgba(255,255,255,0.12)] hover:border-[#FF2D2D] text-white text-xs font-bold px-4 py-2.5 rounded-lg transition-colors cursor-pointer">
                          <Upload className="w-4 h-4 text-[#FF2D2D]" />
                          Upload logo
                        </button>
                        <p className="text-[11px] text-[#71717A]">PNG, JPG up to 2MB. Recommended: 200×200px</p>
                      </div>
                    </div>
                  </div>

                  {/* Names */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#71717A] mb-2 uppercase tracking-wider">Legal Name</label>
                      <input
                        value={form.legal_name}
                        onChange={e => update("legal_name", e.target.value)}
                        className="w-full bg-[#0E0A0A] border border-[rgba(255,255,255,0.12)] focus:border-[#FF2D2D] rounded-lg px-4 py-3 text-xs text-white placeholder:text-[#71717A] focus:outline-none transition-all"
                        placeholder="Your Agency LLC"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#71717A] mb-2 uppercase tracking-wider">Display Name</label>
                      <input
                        value={form.display_name}
                        onChange={e => update("display_name", e.target.value)}
                        className="w-full bg-[#0E0A0A] border border-[rgba(255,255,255,0.12)] focus:border-[#FF2D2D] rounded-lg px-4 py-3 text-xs text-white placeholder:text-[#71717A] focus:outline-none transition-all"
                        placeholder="My Agency"
                      />
                    </div>
                  </div>

                  {/* Brand Color */}
                  <div>
                    <label className="block text-xs font-bold text-[#71717A] mb-3 uppercase tracking-wider">Brand Color</label>
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <input
                          type="color"
                          value={form.primary_color}
                          onChange={e => update("primary_color", e.target.value)}
                          className="w-12 h-12 rounded-lg cursor-pointer border border-[rgba(255,255,255,0.12)] p-1 bg-[#0E0A0A]"
                          style={{ appearance: "none" }}
                        />
                      </div>
                      <input
                        value={form.primary_color}
                        onChange={e => update("primary_color", e.target.value)}
                        className="w-36 bg-[#0E0A0A] border border-[rgba(255,255,255,0.12)] focus:border-[#FF2D2D] rounded-lg px-4 py-3 text-xs text-white font-mono focus:outline-none transition-all"
                        placeholder="#FF2D2D"
                      />
                      <div className="flex-1 bg-[#0D0909] border border-[rgba(255,255,255,0.08)] rounded-lg p-3">
                        <p className="text-[11px] text-[#A1A1AA]">Used in client-facing reports, PDF exports, and email templates</p>
                      </div>
                    </div>
                  </div>

                  {/* Preview Card */}
                  <div className="bg-[#0D0909] border border-[rgba(255,255,255,0.08)] rounded-xl p-5">
                    <p className="text-[11px] font-bold text-[#71717A] uppercase tracking-wider mb-3">Preview — Report Header</p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center font-black text-xl text-white shadow-md" style={{ backgroundColor: form.primary_color }}>
                        {form.display_name.charAt(0) || "A"}
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-white">{form.display_name || "Your Agency"}</p>
                        <p className="text-[11px] font-bold" style={{ color: form.primary_color }}>SearchIntel Report</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ── ACCOUNT ── */}
              {activeSection === "account" && (
                <div className="space-y-5">
                  <div className="bg-[#250B0B] border border-[#FF2D2D]/40 rounded-xl p-5 flex items-center justify-between shadow-md">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[#FF2D2D]/20 flex items-center justify-center">
                        <Shield className="w-6 h-6 text-[#FF2D2D]" />
                      </div>
                      <div>
                        <p className="text-base font-extrabold text-white">Pilot Plan</p>
                        <p className="text-xs text-[#A1A1AA] mt-0.5">Unlimited keywords · Full feature access · Priority support</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#FF2D2D]/20 border border-[#FF2D2D]/40 text-[#FF2D2D] text-xs font-bold">Active</span>
                  </div>

                  {[
                    { label: "Agency ID", value: "mock-agency-001", mono: true },
                    { label: "User Email", value: "admin@example.com", mono: false },
                    { label: "User Role", value: "Super Admin", mono: false },
                    { label: "Max Keywords", value: "1,000", mono: false },
                  ].map(({ label, value, mono }) => (
                    <div key={label}>
                      <label className="block text-xs font-bold text-[#71717A] mb-2 uppercase tracking-wider">{label}</label>
                      <div className={`bg-[#0E0A0A] border border-[rgba(255,255,255,0.12)] rounded-lg px-4 py-3 text-xs ${mono ? "font-mono text-[#A1A1AA]" : "text-white font-bold"}`}>
                        {value}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ── NOTIFICATIONS ── */}
              {activeSection === "notifications" && (
                <div className="space-y-4">
                  {[
                    { key: "notif_email", label: "Email Alerts", desc: "Receive alerts when keyword rankings change significantly" },
                    { key: "notif_weekly", label: "Weekly Digest", desc: "Get a weekly summary of all client performance metrics" },
                    { key: "notif_tasks", label: "Task Due Notifications", desc: "Get notified when tasks are overdue or context has changed" },
                  ].map(({ key, label, desc }) => (
                    <div key={key} className="bg-[#0D0909] border border-[rgba(255,255,255,0.08)] rounded-xl p-5 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-extrabold text-white">{label}</p>
                        <p className="text-xs text-[#A1A1AA] mt-0.5">{desc}</p>
                      </div>
                      <button
                        onClick={() => update(key, !(form as Record<string, unknown>)[key])}
                        className={`relative w-12 h-6 rounded-full transition-colors shrink-0 ml-4 cursor-pointer ${
                          (form as Record<string, unknown>)[key] ? "bg-[#FF2D2D]" : "bg-[#0E0A0A] border border-[rgba(255,255,255,0.12)]"
                        }`}
                      >
                        <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${
                          (form as Record<string, unknown>)[key] ? "left-7" : "left-1"
                        }`} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* ── EMAIL ── */}
              {activeSection === "email" && (
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-[#71717A] mb-2 uppercase tracking-wider">Support Email</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A]" />
                      <input
                        value={form.support_email}
                        onChange={e => update("support_email", e.target.value)}
                        className="w-full bg-[#0E0A0A] border border-[rgba(255,255,255,0.12)] focus:border-[#FF2D2D] rounded-lg pl-11 pr-4 py-3 text-xs text-white placeholder:text-[#71717A] focus:outline-none transition-all font-mono"
                        placeholder="support@yourcompany.com"
                      />
                    </div>
                    <p className="text-xs text-[#A1A1AA] mt-1.5">Shown to clients in exported reports</p>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#71717A] mb-2 uppercase tracking-wider">Report Footer Text</label>
                    <div className="relative">
                      <FileText className="absolute left-4 top-4 w-4 h-4 text-[#71717A]" />
                      <textarea
                        value={form.report_footer}
                        onChange={e => update("report_footer", e.target.value)}
                        rows={3}
                        className="w-full bg-[#0E0A0A] border border-[rgba(255,255,255,0.12)] focus:border-[#FF2D2D] rounded-lg pl-11 pr-4 py-3 text-xs text-white placeholder:text-[#71717A] focus:outline-none transition-all resize-none leading-relaxed"
                        placeholder="© 2025 Your Agency. All rights reserved."
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ── BILLING ── */}
              {activeSection === "billing" && (
                <div className="space-y-5">
                  <div className="bg-[#250B0B] border border-[#FF2D2D]/40 rounded-xl p-6 shadow-md">
                    <p className="text-[11px] text-[#FF2D2D] uppercase tracking-wider font-extrabold mb-1">Current Plan</p>
                    <p className="text-2xl font-extrabold text-white">Pilot</p>
                    <p className="text-xs text-[#A1A1AA] mt-1">Full access to all features during the pilot program</p>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { label: "Keywords Used", value: "37 / 1,000" },
                      { label: "Clients", value: "9" },
                      { label: "Reports Run", value: "142" },
                    ].map(({ label, value }) => (
                      <div key={label} className="bg-[#0D0909] border border-[rgba(255,255,255,0.08)] rounded-xl p-4 text-center">
                        <p className="text-xl font-extrabold text-white font-mono">{value}</p>
                        <p className="text-[11px] text-[#A1A1AA] mt-1 font-medium">{label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Save Button */}
              {!["billing", "account"].includes(activeSection) && (
                <div className="pt-4 border-t border-[rgba(255,255,255,0.08)]">
                  <button
                    onClick={handleSave}
                    className={`flex items-center gap-2 px-6 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      saved
                        ? "bg-[#22C55E]/10 border border-[#22C55E]/30 text-[#22C55E]"
                        : "bg-[#FF2D2D] hover:bg-[#FF3B3B] text-white shadow-[0_0_20px_rgba(255,45,45,0.35)] hover:shadow-[0_0_30px_rgba(255,45,45,0.55)] transition-all hover:-translate-y-0.5"
                    }`}
                  >
                    {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                    {saved ? "Changes saved!" : "Save changes"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
