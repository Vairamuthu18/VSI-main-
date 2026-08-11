"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Plus, Search, Globe, Tag, MapPin, Users, TrendingUp } from "lucide-react";

const MOCK_CLIENTS = [
 { id: "1", name: "VG Digital", brand_name: "VG Digital", website: "vgdigital.com", service_type: "seo", country: "UAE", industry: "Digital Marketing", keywords: 12, winRate: 67, tasks: 3 },
 { id: "2", name: "Athariw", brand_name: "Athariw", website: "athariw.com", service_type: "seo", country: "KSA", industry: "E-commerce", keywords: 8, winRate: 42, tasks: 2 },
 { id: "3", name: "ValGrow Labs", brand_name: "ValGrow Labs", website: "valgrowing.com", service_type: "geo", country: "UAE", industry: "SaaS", keywords: 15, winRate: 53, tasks: 2 },
 { id: "4", name: "Tap Payments", brand_name: "Tap Payments", website: "tap.company", service_type: "geo", country: "KSA", industry: "FinTech", keywords: 10, winRate: 80, tasks: 1 },
 { id: "5", name: "ALEX", brand_name: "ALEX", website: "alex.sa", service_type: "geo", country: "Egypt", industry: "Retail", keywords: 6, winRate: 33, tasks: 0 },
 { id: "6", name: "ValGrow Trial", brand_name: "ValGrow Trial", website: "trial.valgrow.com", service_type: "geo", country: "UAE", industry: "Consulting", keywords: 4, winRate: 25, tasks: 0 },
 { id: "7", name: "MENA Cyber Wire", brand_name: "MENA Cyber Wire", website: "menacyberwire.com", service_type: "geo", country: "UAE", industry: "Cybersecurity", keywords: 9, winRate: 55, tasks: 1 },
 { id: "8", name: "TestB4Pilot", brand_name: "TestB4Pilot", website: "testb4pilot.com", service_type: "geo", country: "KSA", industry: "Tech", keywords: 3, winRate: 0, tasks: 0 },
 { id: "9", name: "Chris McElroy", brand_name: "Chris McElroy", website: "chrismcelroy.com", service_type: "geo", country: "USA", industry: "Personal Brand", keywords: 7, winRate: 71, tasks: 1 },
];

const SERVICE_BADGE: Record<string, { label: string; color: string }> = {
 seo: { label: "SEO", color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
 geo: { label: "GEO", color: "bg-[#FF4500]/20 text-[#FF4500] border-[#FF4500]/30" },
};

const AVATAR_COLORS = [
 "from-[#FF4500] to-[#FF6B35]",
 "from-blue-500 to-blue-600",
 "from-[#00E676] to-emerald-600",
 "from-purple-500 to-purple-600",
 "from-[#FFD600] to-yellow-600",
];

export default function ClientsPage() {
 const [query, setQuery] = useState("");

 const filtered = MOCK_CLIENTS.filter((c) => {
  const q = query.toLowerCase();
  return (
   c.name.toLowerCase().includes(q) ||
   c.brand_name.toLowerCase().includes(q) ||
   c.website.toLowerCase().includes(q) ||
   c.industry.toLowerCase().includes(q) ||
   c.country.toLowerCase().includes(q)
  );
 });

 const avgWin = Math.round(MOCK_CLIENTS.reduce((s, c) => s + c.winRate, 0) / MOCK_CLIENTS.length);
 const totalKw = MOCK_CLIENTS.reduce((s, c) => s + c.keywords, 0);

  return (
    <div className="min-h-[calc(100vh-60px)] bg-background p-3 sm:p-6 font-sans text-foreground transition-colors">
      <div className="max-w-[1400px] mx-auto bg-card rounded-2xl p-6 lg:p-8 shadow-sm border border-border min-h-[calc(100vh-108px)] transition-colors">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-border">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">Clients</h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 font-medium">{MOCK_CLIENTS.length} clients across your agency</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search clients…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="bg-muted-bg border border-border rounded-lg pl-9 pr-4 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#FF2D2D] focus:ring-2 focus:ring-[#FF2D2D]/20 w-60 transition-all"
              />
            </div>
            <Link
              href="/dashboard/clients/new"
              className="flex items-center gap-2 bg-[#FF2D2D] hover:bg-[#FF3B3B] text-white text-xs font-bold px-5 py-2.5 rounded-lg shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Client
            </Link>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "TOTAL CLIENTS", value: MOCK_CLIENTS.length, sub: "across agency", Icon: Users, color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20" },
            { label: "SEO CLIENTS", value: MOCK_CLIENTS.filter(c => c.service_type === "seo").length, sub: "search focused", Icon: Search, color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20" },
            { label: "GEO CLIENTS", value: MOCK_CLIENTS.filter(c => c.service_type === "geo").length, sub: "AI visibility", Icon: Globe, color: "text-[#FF2D2D]", bg: "bg-burgundy", border: "border-[#FF2D2D]/30" },
            { label: "AVG WIN RATE", value: `${avgWin}%`, sub: `${totalKw} keywords`, Icon: TrendingUp, color: "text-[#22C55E]", bg: "bg-[#22C55E]/10", border: "border-[#22C55E]/20" },
          ].map(({ label, value, sub, Icon, color, bg, border }) => (
            <div key={label} className={`bg-card border ${border} rounded-xl p-5 flex items-center gap-4 shadow-sm hover:border-[#FF2D2D]/40 transition-all`}>
              <div className={`w-10 h-10 rounded-lg ${bg} border border-border flex items-center justify-center shrink-0`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground font-bold uppercase tracking-wider">{label}</p>
                <p className="text-2xl font-extrabold text-foreground leading-none mt-1 font-mono">{value}</p>
                <p className="text-[11px] text-muted-foreground mt-1 font-medium">{sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Client Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((client, idx) => {
            const isGeo = client.service_type === "geo";
            const winColor = client.winRate >= 60 ? "#22C55E" : client.winRate >= 40 ? "#F59E0B" : "#FF2D2D";
            const avatarBg = isGeo ? "bg-[#FF2D2D]" : idx % 2 === 0 ? "bg-[#FF3B3B]" : "bg-[#3B82F6]";
            return (
              <Link
                key={client.id}
                href={`/dashboard/clients/${client.id}`}
                className="group bg-card border border-border hover:border-[#FF2D2D]/40 rounded-xl p-5 transition-all duration-200 hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  {/* Top row */}
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-10 h-10 rounded-full ${avatarBg} flex items-center justify-center shrink-0 shadow-sm`}>
                      <span className="text-sm font-extrabold text-white">{client.brand_name.charAt(0)}</span>
                    </div>
                    <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                      isGeo 
                        ? "bg-burgundy text-[#FF2D2D] border-[#FF2D2D]/40" 
                        : "bg-blue-500/10 text-blue-500 border-blue-500/30"
                    }`}>
                      {client.service_type.toUpperCase()}
                    </span>
                  </div>

                  {/* Name + website */}
                  <h3 className="text-base font-extrabold text-foreground group-hover:text-[#FF2D2D] transition-colors leading-tight mb-0.5">
                    {client.brand_name}
                  </h3>
                  <p className="text-xs font-mono text-muted-foreground mb-3">{client.website}</p>

                  {/* Meta tags */}
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground mb-5">
                    {client.industry && (
                      <span className="flex items-center gap-1 bg-muted-bg border border-border px-2.5 py-1 rounded-md font-medium">
                        <Tag className="w-2.5 h-2.5 text-muted-foreground" /> {client.industry}
                      </span>
                    )}
                    {client.country && (
                      <span className="flex items-center gap-1 bg-muted-bg border border-border px-2.5 py-1 rounded-md font-medium">
                        <MapPin className="w-2.5 h-2.5 text-muted-foreground" /> {client.country}
                      </span>
                    )}
                  </div>
                </div>

                {/* Win rate */}
                <div className="mt-auto pt-3 border-t border-border">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-[11px] text-muted-foreground font-semibold">Win Rate</span>
                    <span className="text-xs font-extrabold font-mono" style={{ color: winColor }}>{client.winRate}%</span>
                  </div>
                  <div className="h-1.5 bg-muted-bg rounded-full overflow-hidden border border-border">
                    <div
                      className="h-full rounded-full transition-all duration-500 shadow-xs"
                      style={{ width: `${client.winRate}%`, backgroundColor: winColor }}
                    />
                  </div>
                  <div className="flex justify-between items-center mt-2.5">
                    <span className="text-[11px] text-muted-foreground font-medium font-mono">{client.keywords} keywords</span>
                    {client.tasks > 0 && (
                      <span className="text-[11px] text-[#FF2D2D] font-extrabold">{client.tasks} open tasks</span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}

          {/* Add Client Card */}
          <Link
            href="/dashboard/clients/new"
            className="group bg-card border border-dashed border-border hover:border-[#FF2D2D] rounded-xl p-5 flex flex-col items-center justify-center gap-3 transition-all duration-200 min-h-[240px]"
          >
            <div className="w-11 h-11 rounded-xl bg-muted-bg border border-border group-hover:border-[#FF2D2D]/40 group-hover:bg-burgundy flex items-center justify-center transition-colors">
              <Plus className="w-5 h-5 text-muted-foreground group-hover:text-[#FF2D2D] transition-colors" />
            </div>
            <p className="text-xs text-muted-foreground group-hover:text-foreground transition-colors font-bold uppercase tracking-wider">Add new client</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
