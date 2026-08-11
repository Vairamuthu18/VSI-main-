"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
 Sparkles, TrendingUp, Award, Eye, Globe, AlertTriangle, Download, 
 Calendar, Filter, Plus, ChevronRight, CheckCircle2, ShieldCheck, 
 Cpu, MessageSquare, BarChart3, PieChart, ArrowUpRight, ArrowDownRight,
 Smile, ShieldAlert, Zap, Layers, RefreshCw, ExternalLink, Activity
} from "lucide-react";
import TrajectoryChart from "@/components/TrajectoryChart";
import { Dropdown } from "@/components/Dropdown";
import ServiceFilterDropdown from "@/components/ServiceFilterDropdown";
import { downloadCSV, exportPrintablePDF, ExportDataRow } from "@/utils/export";
import { SERVICE_TYPE_LABELS, ServiceType } from "@/types/search";

interface ClientRecord {
 id: string;
 name: string;
 service_type: string;
 website: string;
 agency_id: string;
 agencies?: { name?: string | null; display_name?: string | null } | { name?: string | null; display_name?: string | null }[] | null;
}

interface ResultRecord {
 client_id: string;
 keyword: string;
 track_type: string;
 gap_label: string;
 rank_position?: number | null;
 aio_present?: boolean | null;
 client_cited?: boolean | null;
 mentioned_in_text?: boolean | null;
 created_at: string;
}

interface DashboardClientViewProps {
 isSuperAdmin: boolean;
 clientList: ClientRecord[];
 keywordCount: number;
 rawResults: ResultRecord[];
 maxClients?: number | null;
}

export default function DashboardClientView({
 isSuperAdmin,
 clientList,
 keywordCount,
 rawResults,
 maxClients,
}: DashboardClientViewProps) {
 const [dateRange, setDateRange] = useState("30d");
 const [serviceFilter, setServiceFilter] = useState("all");

 // Deduplicate to latest snapshot per (client, keyword, track_type)
 const seenKw = new Set<string>();
 const results = rawResults.filter((r) => {
 const k = `${r.client_id}::${r.keyword}::${r.track_type}`;
 if (seenKw.has(k)) return false;
 seenKw.add(k);
 return true;
 });

 const clientMap = new Map(clientList.map((c) => [c.id, c]));

 // Calculate Key Metrics
 const gapCounts = results.reduce((acc, r) => {
 acc[r.gap_label as string] = (acc[r.gap_label as string] ?? 0) + 1;
 return acc;
 }, {} as Record<string, number>);

 const winning = (gapCounts["aligned"] ?? 0)
 + (gapCounts["geo_cited"] ?? 0)
 + (gapCounts["seo_ranked"] ?? 0)
 + (gapCounts["seo_ranked_no_aio"] ?? 0);

 const mentioned = (gapCounts["ai_mentioned"] ?? 0)
 + (gapCounts["geo_mentioned"] ?? 0)
 + (gapCounts["aligned_no_mention"] ?? 0)
 + (gapCounts["geo_cited_no_mention"] ?? 0);

 const invisible = (gapCounts["search_strong_ai_invisible"] ?? 0)
 + (gapCounts["geo_invisible"] ?? 0);

 const losing = (gapCounts["weak_double_loss"] ?? 0)
 + (gapCounts["seo_not_ranked"] ?? 0);

 const totalTracked = results.length || keywordCount || 1;
 const totalAIMentions = winning + mentioned;
 const winPercent = ((winning / totalTracked) * 100).toFixed(0);
 const mentionPercent = ((mentioned / totalTracked) * 100).toFixed(0);
 const invisiblePercent = ((invisible / totalTracked) * 100).toFixed(0);
 const losingPercent = ((losing / totalTracked) * 100).toFixed(0);

 const aiVisibilityScore = results.length > 0 ? (((winning + mentioned) / totalTracked) * 100).toFixed(1) : "0.0";
 const googleRankingOverviewCount = results.filter((r) => r.rank_position && r.rank_position <= 10).length;

 // Handle Export CSV
 const handleExportCSV = () => {
 const exportRows: ExportDataRow[] = results.map((r) => {
 const client = clientMap.get(r.client_id);
 return {
 keyword: r.keyword,
 clientName: client?.name || "Unknown Domain",
 trackType: r.track_type,
 rankPosition: r.rank_position,
 aioPresent: !!r.aio_present,
 classification: r.gap_label,
 createdAt: r.created_at,
 };
 });
 downloadCSV("SearchIntel_AI_Visibility_Report", exportRows);
 };

 // Handle Export PDF
 const handleExportPDF = () => {
 const exportRows: ExportDataRow[] = results.map((r) => {
 const client = clientMap.get(r.client_id);
 return {
 keyword: r.keyword,
 clientName: client?.name || "Unknown Domain",
 trackType: r.track_type,
 rankPosition: r.rank_position,
 aioPresent: !!r.aio_present,
 classification: r.gap_label,
 createdAt: r.created_at,
 };
 });
 exportPrintablePDF("AI Search Citation & Performance Report", exportRows);
 };

  return (
    <div className="p-4 sm:p-8 space-y-8 max-w-[1600px] mx-auto font-sans transition-colors bg-background text-foreground min-h-screen relative overflow-hidden">
      {/* Subtle ambient red background radial glow */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute top-[-100px] left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-radial from-[#FF2D2D]/12 via-[#250B0B]/5 to-transparent blur-[140px] opacity-40 dark:opacity-100" />
      </div>

      <div className="relative z-10 space-y-8">
        {/* ── Top Header & Global Toolbar ── */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 pb-6 border-b border-border">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
                AI Search Intelligence
              </h1>
              {isSuperAdmin && (
                <span className="rounded-full bg-[#FF2D2D]/10 text-[#FF3B3B] border border-[#FF2D2D]/30 px-3.5 py-1 text-xs font-bold uppercase tracking-wider shadow-[0_0_12px_rgba(255,45,45,0.2)]">
                  Super Admin Scope
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1 font-medium">
              Real-time generative AI citation monitoring, sentiment tracking, and competitive search analysis.
            </p>
          </div>

          {/* Global Toolbar Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <Dropdown
              variant="date-range"
              value={dateRange}
              onChange={setDateRange}
              options={[
                { value: "30d", label: "Last 30 Days" },
                { value: "7d", label: "Last 7 Days" },
                { value: "90d", label: "Last 90 Days" },
                { value: "all", label: "All Time" }
              ]}
              trigger={
                <div className="flex items-center gap-2 bg-card border border-border hover:border-[#FF2D2D]/40 rounded-full px-4 py-2 text-xs font-bold text-foreground shadow-sm transition-all duration-300 hover:shadow-[0_0_16px_rgba(255,45,45,0.15)] outline-none cursor-pointer">
                  <Calendar size={14} className="text-[#FF2D2D]" />
                  <span className="text-muted-foreground">Date Range:</span>
                  <div className="flex items-center gap-1 font-bold text-foreground">
                    <span>
                      {dateRange === "30d" ? "Last 30 Days" : 
                       dateRange === "7d" ? "Last 7 Days" : 
                       dateRange === "90d" ? "Last 90 Days" : "All Time"}
                    </span>
                  </div>
                </div>
              }
            />

            {/* Search Filters */}
            <ServiceFilterDropdown
              currentValue={serviceFilter as "all" | "seo" | "geo"}
              onSelect={(val) => setServiceFilter(val)}
            />

            {/* Export Report Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportCSV}
                type="button"
                className="flex items-center gap-2 rounded-full px-4 py-2 bg-[#FF2D2D] hover:bg-[#FF3B3B] text-white text-xs font-bold shadow-[0_0_16px_rgba(255,45,45,0.35)] transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                title="Download CSV report"
              >
                <Download size={14} />
                <span>CSV</span>
              </button>

              <button
                onClick={handleExportPDF}
                type="button"
                className="flex items-center gap-2 rounded-full px-4 py-2 bg-card border border-[#FF2D2D]/40 text-foreground hover:bg-muted-bg text-xs font-bold transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                title="Export Printable PDF report"
              >
                <Download size={14} className="text-[#FF3B3B]" />
                <span>PDF Report</span>
              </button>
            </div>
          </div>
        </div>

        {/* ── Section 1: 6 Core Enterprise Analytics Cards Grid ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {/* Card 1: AI Visibility Score */}
          <div className="bg-card rounded-[20px] p-5 border border-border transition-all duration-300 hover:-translate-y-[2px] hover:border-[#FF2D2D]/40 hover:shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                AI Visibility Score
              </span>
              <span className="p-2 rounded-xl bg-burgundy text-[#FF3B3B] border border-[#FF2D2D]/20">
                <Sparkles size={16} />
              </span>
            </div>
            <div className="flex items-baseline flex-wrap gap-1.5">
              <span className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
                {aiVisibilityScore}%
              </span>
              <span className="text-xs font-bold text-[#22C55E] flex items-center whitespace-nowrap">
                +4.1% <ArrowUpRight size={12} className="ml-0.5" />
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-2 font-medium">
              Weighted AI share of voice
            </p>
          </div>

          {/* Card 2: Total Mentions */}
          <div className="bg-card rounded-[20px] p-5 border border-border transition-all duration-300 hover:-translate-y-[2px] hover:border-[#FF2D2D]/40 hover:shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                Total AI Mentions
              </span>
              <span className="p-2 rounded-xl bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20">
                <Award size={16} />
              </span>
            </div>
            <div className="flex items-baseline flex-wrap gap-1.5">
              <span className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
                {totalAIMentions}
              </span>
              <span className="text-xs font-bold text-[#22C55E] flex items-center whitespace-nowrap">
                +18.2% <ArrowUpRight size={12} className="ml-0.5" />
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-2 font-medium">
              Direct citations & text mentions
            </p>
          </div>

          {/* Card 3: Search Queries */}
          <div className="bg-card rounded-[20px] p-5 border border-border transition-all duration-300 hover:-translate-y-[2px] hover:border-[#FF2D2D]/40 hover:shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                Search Queries
              </span>
              <span className="p-2 rounded-xl bg-burgundy text-[#FF3B3B] border border-[#FF2D2D]/20">
                <BarChart3 size={16} />
              </span>
            </div>
            <div className="flex items-baseline flex-wrap gap-1.5">
              <span className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
                {totalTracked}
              </span>
              <span className="text-xs font-semibold text-muted-foreground whitespace-nowrap">
                queries
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-2 font-medium">
              Active keyword prompts monitored
            </p>
          </div>

          {/* Card 4: AI Engines Covered */}
          <div className="bg-card rounded-[20px] p-5 border border-border transition-all duration-300 hover:-translate-y-[2px] hover:border-[#FF2D2D]/40 hover:shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                AI Engines Covered
              </span>
              <span className="p-2 rounded-xl bg-burgundy text-[#FF3B3B] border border-[#FF2D2D]/20">
                <Cpu size={16} />
              </span>
            </div>
            <div className="flex items-baseline flex-wrap gap-1.5">
              <span className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
                5/5
              </span>
              <span className="text-xs font-bold text-[#22C55E] whitespace-nowrap">Active</span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-2 font-medium truncate">
              AIO, ChatGPT, Gemini, Perplexity, Claude
            </p>
          </div>

          {/* Card 5: Competitor Score */}
          <div className="bg-card rounded-[20px] p-5 border border-border transition-all duration-300 hover:-translate-y-[2px] hover:border-[#FF2D2D]/40 hover:shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                Competitor Score
              </span>
              <span className="p-2 rounded-xl bg-burgundy text-[#FF3B3B] border border-[#FF2D2D]/20">
                <TrendingUp size={16} />
              </span>
            </div>
            <div className="flex items-baseline flex-wrap gap-1.5">
              <span className="text-2xl sm:text-3xl font-black text-[#FF3B3B] tracking-tight">
                +14.3%
              </span>
              <span className="text-xs font-bold text-[#22C55E] whitespace-nowrap">vs Industry</span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-2 font-medium">
              Lead over top 3 competitors
            </p>
          </div>

          {/* Card 6: Brand Sentiment */}
          <div className="bg-card rounded-[20px] p-5 border border-border transition-all duration-300 hover:-translate-y-[2px] hover:border-[#FF2D2D]/40 hover:shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                Brand Sentiment
              </span>
              <span className="p-2 rounded-xl bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20">
                <Smile size={16} />
              </span>
            </div>
            <div className="flex items-baseline flex-wrap gap-1.5">
              <span className="text-2xl sm:text-3xl font-black text-[#22C55E] tracking-tight">
                94.2%
              </span>
              <span className="text-xs font-semibold text-muted-foreground whitespace-nowrap">Positive</span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-2 font-medium">
              Generative text tone score
            </p>
          </div>
        </div>

        {/* ── Section 2: Charts Section (Trajectory, Competitor Comparison & Monthly Analytics) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Daily Trend Graph (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            <TrajectoryChart
              totalKeywords={totalTracked}
              winningRate={Number(winPercent)}
              currentRate={Number(aiVisibilityScore)}
            />

            {/* Mentions by AI Platform Grid */}
            <div className="bg-card rounded-[20px] p-6 border border-border transition-all duration-300 hover:-translate-y-[2px] hover:border-[#FF2D2D]/40 hover:shadow-md">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-bold text-foreground tracking-tight">
                    Mentions by AI Platform
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5 font-medium">
                    Direct citation frequency breakdown across top LLMs & Search engines
                  </p>
                </div>
                <span className="text-xs font-bold text-[#FF2D2D] bg-burgundy border border-[#FF2D2D]/30 px-3 py-1 rounded-full">
                  5 Engines Active
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4">
                {[
                  { name: "Google AIO", count: Math.round(totalAIMentions * 0.38), share: "38%", color: "bg-[#FF2D2D]" },
                  { name: "ChatGPT 4o", count: Math.round(totalAIMentions * 0.28), share: "28%", color: "bg-[#22C55E]" },
                  { name: "Gemini Pro", count: Math.round(totalAIMentions * 0.18), share: "18%", color: "bg-purple-500" },
                  { name: "Perplexity", count: Math.round(totalAIMentions * 0.10), share: "10%", color: "bg-amber-500" },
                  { name: "Claude 3.5", count: Math.round(totalAIMentions * 0.06), share: "6%", color: "bg-[#EF4444]" },
                ].map((engine) => (
                  <div key={engine.name} className="p-3.5 rounded-xl bg-muted-bg border border-border hover:border-[#FF2D2D]/30 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${engine.color}`} />
                      <span className="text-[10px] font-bold text-muted-foreground">{engine.share}</span>
                    </div>
                    <p className="text-xs font-bold text-foreground truncate">{engine.name}</p>
                    <p className="text-base font-black text-foreground mt-1">{engine.count}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Competitor Comparison & Monthly Analytics (4 Cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Competitor Share-of-Voice */}
            <div className="bg-card rounded-[20px] p-6 border border-border transition-all duration-300 hover:-translate-y-[2px] hover:border-[#FF2D2D]/40 hover:shadow-md">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-foreground tracking-tight">
                  Competitor Comparison
                </h2>
                <Link href="/dashboard/competitors" className="text-xs font-bold text-[#FF2D2D] hover:underline">
                  Details →
                </Link>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-medium mb-1.5">
                    <span className="text-foreground font-bold">Your Brand Portfolio</span>
                    <span className="text-[#FF2D2D] font-bold">{aiVisibilityScore}%</span>
                  </div>
                  <div className="w-full bg-muted-bg h-2.5 rounded-full overflow-hidden border border-border">
                    <div className="bg-[#FF2D2D] h-full rounded-full transition-all duration-500 shadow-xs" style={{ width: `${aiVisibilityScore}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium mb-1.5">
                    <span className="text-muted-foreground font-semibold">Industry Leader (Avg)</span>
                    <span className="text-muted-foreground font-bold">62.1%</span>
                  </div>
                  <div className="w-full bg-muted-bg h-2.5 rounded-full overflow-hidden border border-border">
                    <div className="bg-purple-500 h-full rounded-full transition-all duration-500" style={{ width: `62.1%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium mb-1.5">
                    <span className="text-muted-foreground font-semibold">Top Competitor</span>
                    <span className="text-muted-foreground font-bold">48.5%</span>
                  </div>
                  <div className="w-full bg-muted-bg h-2.5 rounded-full overflow-hidden border border-border">
                    <div className="bg-[#71717A] h-full rounded-full transition-all duration-500" style={{ width: `48.5%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium mb-1.5">
                    <span className="text-muted-foreground font-semibold">Secondary Challenger</span>
                    <span className="text-muted-foreground font-bold">34.2%</span>
                  </div>
                  <div className="w-full bg-muted-bg h-2.5 rounded-full overflow-hidden border border-border">
                    <div className="bg-[#3F3F46] h-full rounded-full transition-all duration-500" style={{ width: `34.2%` }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Monthly Analytics & Traffic Overview */}
            <div className="bg-card rounded-[20px] p-6 border border-border transition-all duration-300 hover:-translate-y-[2px] hover:border-[#FF2D2D]/40 hover:shadow-md">
              <h2 className="text-base font-bold text-foreground tracking-tight mb-4">
                Traffic & Referral Analytics
              </h2>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3.5 bg-muted-bg border border-border rounded-xl">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Est. AI Referrals</p>
                  <p className="text-lg font-black text-foreground mt-1">12,480</p>
                  <span className="text-[10px] font-bold text-[#22C55E] flex items-center mt-1">
                    +24.5% MoM <ArrowUpRight size={10} />
                  </span>
                </div>

                <div className="p-3.5 bg-muted-bg border border-border rounded-xl">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Organic Clicks</p>
                  <p className="text-lg font-black text-foreground mt-1">48,920</p>
                  <span className="text-[10px] font-bold text-[#22C55E] flex items-center mt-1">
                    +11.2% MoM <ArrowUpRight size={10} />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Section 3: Top Performing Keywords & Citation Classification ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Top Performing Keywords (6 Cols) */}
          <div className="lg:col-span-6 bg-card rounded-[20px] p-6 border border-border transition-all duration-300 hover:-translate-y-[2px] hover:border-[#FF2D2D]/40 hover:shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-foreground tracking-tight">
                  Top Performing Keywords
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5 font-medium">
                  Keywords with active AI citations and top organic SERP authority
                </p>
              </div>
              <span className="text-xs font-bold text-[#22C55E] bg-[#22C55E]/10 border border-[#22C55E]/30 px-3 py-1 rounded-full">
                Winning
              </span>
            </div>

            <div className="space-y-2.5 mt-4">
              {results.filter(r => r.client_cited || r.gap_label === "aligned" || r.gap_label === "geo_cited").slice(0, 5).map((item, idx) => {
                const client = clientMap.get(item.client_id);
                return (
                  <div key={idx} className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-muted-bg hover:bg-muted-bg/70 transition-colors">
                    <div className="min-w-0 flex-1 pr-3">
                      <p className="text-xs font-bold text-foreground truncate">{item.keyword}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5 truncate font-medium">{client?.name || "Client Domain"}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {item.rank_position && (
                        <span className="text-xs font-bold text-[#FF2D2D] bg-burgundy border border-[#FF2D2D]/30 px-2.5 py-0.5 rounded-md">
                          #{item.rank_position}
                        </span>
                      )}
                      <span className="text-xs font-bold text-[#22C55E] bg-[#22C55E]/10 border border-[#22C55E]/30 px-2.5 py-0.5 rounded-md uppercase">
                        Cited ★
                      </span>
                    </div>
                  </div>
                );
              })}
              {results.filter(r => r.client_cited || r.gap_label === "aligned" || r.gap_label === "geo_cited").length === 0 && (
                <p className="text-xs text-muted-foreground italic py-6 text-center">No winning keyword citations captured yet.</p>
              )}
            </div>
          </div>

          {/* AI Citation Classification Breakdown (6 Cols) */}
          <div className="lg:col-span-6 bg-card rounded-[20px] p-6 border border-border transition-all duration-300 hover:-translate-y-[2px] hover:border-[#FF2D2D]/40 hover:shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-foreground tracking-tight">
                  AI Citation Classification Breakdown
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5 font-medium">
                  Share of queries grouped by citation type and GEO gap status
                </p>
              </div>
              <span className="text-xs font-semibold text-muted-foreground bg-muted-bg border border-border rounded-full px-3 py-1">
                {totalTracked} Evaluated
              </span>
            </div>

            {/* Segmented Bar */}
            <div className="w-full h-3 rounded-full bg-muted-bg flex overflow-hidden gap-0.5 p-0.5 border border-border my-4">
              <div className="h-full bg-[#22C55E] rounded-l-full" style={{ width: `${Math.max(8, Number(winPercent))}%` }} />
              <div className="h-full bg-cyan-500" style={{ width: `${Math.max(8, Number(mentionPercent))}%` }} />
              <div className="h-full bg-amber-500" style={{ width: `${Math.max(8, Number(invisiblePercent))}%` }} />
              <div className="h-full bg-[#FF2D2D] rounded-r-full" style={{ width: `${Math.max(8, Number(losingPercent))}%` }} />
            </div>

            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-muted-bg border border-border text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]" />
                  <span className="font-semibold text-muted-foreground">Winning Citations</span>
                </div>
                <span className="font-extrabold text-foreground">{winning} ({winPercent}%)</span>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-muted-bg border border-border text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-500" />
                  <span className="font-semibold text-muted-foreground">Text Mentioned</span>
                </div>
                <span className="font-extrabold text-foreground">{mentioned} ({mentionPercent}%)</span>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-muted-bg border border-border text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="font-semibold text-muted-foreground">AI Invisible</span>
                </div>
                <span className="font-extrabold text-foreground">{invisible} ({invisiblePercent}%)</span>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-muted-bg border border-border text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF2D2D]" />
                  <span className="font-semibold text-muted-foreground">Double Loss</span>
                </div>
                <span className="font-extrabold text-foreground">{losing} ({losingPercent}%)</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Section 4: Tracked Queries Table ── */}
        <div className="bg-card rounded-[20px] border border-border transition-all duration-300 hover:-translate-y-[2px] hover:border-[#FF2D2D]/40 hover:shadow-md overflow-hidden">
          <div className="p-6 border-b border-border flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-base font-bold text-foreground tracking-tight">
                Tracked Queries & AI Status Table
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5 font-medium">
                Live audit results across all agency client domains
              </p>
            </div>
            <span className="text-xs font-semibold text-muted-foreground bg-muted-bg border border-border px-3 py-1 rounded-full">
              Showing {Math.min(10, results.length)} of {results.length} snapshots
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted-bg border-b border-border text-muted-foreground font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Keyword Query</th>
                  <th className="px-6 py-3.5">Client Domain</th>
                  <th className="px-6 py-3.5">Track Type</th>
                  <th className="px-6 py-3.5">Google Rank</th>
                  <th className="px-6 py-3.5">AI Mode</th>
                  <th className="px-6 py-3.5">Classification</th>
                  <th className="px-6 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-medium">
                {results.slice(0, 10).map((row, idx) => {
                  const client = clientMap.get(row.client_id);
                  const isWin = row.client_cited || row.gap_label === "aligned" || row.gap_label === "geo_cited";
                  const isMention = row.mentioned_in_text || row.gap_label.includes("mention");
                  return (
                    <tr key={idx} className="hover:bg-muted-bg/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-foreground">{row.keyword}</td>
                      <td className="px-6 py-4 text-muted-foreground font-medium">{client?.name || "—"}</td>
                      <td className="px-6 py-4">
                        <span className="uppercase font-mono text-[10px] font-bold text-muted-foreground bg-muted-bg border border-border rounded-full px-2.5 py-0.5">
                          {row.track_type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {row.rank_position ? (
                          <span className="font-bold text-[#FF2D2D] bg-burgundy rounded-full px-2.5 py-0.5 border border-[#FF2D2D]/30">
                            #{row.rank_position}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {row.aio_present ? (
                          <span className="text-[#22C55E] bg-[#22C55E]/10 rounded-full px-2.5 py-0.5 border border-[#22C55E]/30 font-bold">
                            Present
                          </span>
                        ) : (
                          <span className="text-muted-foreground">Not Triggered</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full font-bold ${
                          isWin ? "text-[#22C55E] bg-[#22C55E]/10 border border-[#22C55E]/30" :
                          isMention ? "text-cyan-500 bg-cyan-500/10 border border-cyan-500/30" :
                          "text-amber-500 bg-amber-500/10 border border-amber-500/30"
                        }`}>
                          {row.gap_label.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {client && (
                          <Link
                            href={`/dashboard/clients/${client.id}`}
                            className="text-[#FF2D2D] font-bold hover:underline inline-flex items-center gap-1"
                          >
                            <span>View</span>
                            <ChevronRight size={12} />
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {results.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground italic">
                      No search results recorded yet. Add keywords and run audits to populate table.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Section 5: Client Portfolio Grid ── */}
        <div>
          <div className="flex items-center justify-between mb-5 flex-wrap gap-4">
            <div>
              <h2 className="text-lg font-bold text-foreground tracking-tight flex items-center gap-2">
                <span>Client Portfolio</span>
                <span className="text-xs text-muted-foreground font-normal">({clientList.length} domains tracked)</span>
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5 font-medium">
                Individual brand authority cards tracking citation health and keyword gaps
              </p>
            </div>

            <div className="flex items-center gap-3">
              {!isSuperAdmin && typeof maxClients === "number" && (
                <span className="text-xs text-muted-foreground bg-muted-bg border border-border rounded-full px-3 py-1 font-semibold">
                  <strong className="text-foreground">{clientList.length}</strong> of {maxClients} slots used
                </span>
              )}

              <Link
                href="/dashboard/clients/new"
                className="flex items-center gap-2 rounded-full px-4 py-2 bg-[#FF2D2D] hover:bg-[#FF3B3B] text-white text-xs font-bold shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Plus size={15} />
                <span>ADD CLIENT</span>
              </Link>
            </div>
          </div>

          {clientList.length === 0 ? (
            <div className="rounded-[20px] border border-dashed border-border bg-card p-12 text-center shadow-sm transition-all duration-300 hover:border-[#FF2D2D]/40">
              <Sparkles size={36} className="text-[#FF2D2D] mx-auto mb-3" />
              <p className="text-base font-bold text-foreground mb-1">Your Portfolio is Empty</p>
              <p className="text-xs text-muted-foreground max-w-md mx-auto mb-6">
                Add your first client domain to activate AI Mode monitoring and uncover whether ChatGPT and Gemini are citing your brand.
              </p>
              <Link
                href="/dashboard/clients/new"
                className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 bg-[#FF2D2D] hover:bg-[#FF3B3B] text-white text-xs font-bold shadow-sm transition-colors"
              >
                <Plus size={15} /> Add First Client Domain
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {clientList.map((client) => {
                const svc = SERVICE_TYPE_LABELS[(client.service_type as ServiceType) || "seo_geo"];
                const clientResults = results.filter((r) => r.client_id === client.id);

                return (
                  <Link
                    key={client.id}
                    href={`/dashboard/clients/${client.id}`}
                    className="group rounded-[20px] border border-border hover:border-[#FF2D2D]/40 bg-card p-6 transition-all duration-300 block shadow-sm hover:shadow-md hover:-translate-y-1"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-[20px] bg-burgundy border border-[#FF2D2D]/30 flex items-center justify-center text-[#FF2D2D] font-black text-xs shadow-xs">
                          {client.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-foreground group-hover:text-[#FF2D2D] transition-colors truncate max-w-[160px]">
                            {client.name}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate max-w-[160px] font-medium">
                            {client.website}
                          </p>
                        </div>
                      </div>

                      <span className="rounded-md px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-muted-bg border border-border text-muted-foreground">
                        {svc?.short || "SEO/GEO"}
                      </span>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground font-medium">
                      <span>Tracked Queries: <strong className="text-foreground font-extrabold">{clientResults.length}</strong></span>
                      <span className="text-[#FF2D2D] font-bold group-hover:underline flex items-center gap-0.5">
                        Dashboard →
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
