"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
 Users, ShieldAlert, ArrowUpRight, TrendingUp, Search, Plus, 
 ChevronRight, Award, BarChart3, AlertCircle, ExternalLink, Filter
} from "lucide-react";

interface CompetitorData {
 id: string;
 name: string;
 domain: string;
 visibilityScore: number;
 aiMentionsCount: number;
 topEngine: string;
 gapStatus: "Leading" | "Tied" | "Lagging";
 sentiment: string;
}

const mockCompetitors: CompetitorData[] = [
 {
 id: "comp-1",
 name: "Apex Search Corp",
 domain: "apexsearch.com",
 visibilityScore: 84.2,
 aiMentionsCount: 342,
 topEngine: "Google AIO",
 gapStatus: "Leading",
 sentiment: "96% Positive",
 },
 {
 id: "comp-2",
 name: "BrightPulse AI",
 domain: "brightpulse.io",
 visibilityScore: 71.8,
 aiMentionsCount: 289,
 topEngine: "ChatGPT (GPT-4o)",
 gapStatus: "Tied",
 sentiment: "91% Positive",
 },
 {
 id: "comp-3",
 name: "VectorRank Labs",
 domain: "vectorrank.ai",
 visibilityScore: 58.4,
 aiMentionsCount: 194,
 topEngine: "Gemini 1.5 Pro",
 gapStatus: "Lagging",
 sentiment: "88% Neutral",
 },
 {
 id: "comp-4",
 name: "Synthetix Growth",
 domain: "synthetixgrowth.com",
 visibilityScore: 42.1,
 aiMentionsCount: 112,
 topEngine: "Perplexity AI",
 gapStatus: "Lagging",
 sentiment: "82% Neutral",
 },
];

export default function CompetitorsPage() {
 const [searchQuery, setSearchQuery] = useState("");
 const [competitors, setCompetitors] = useState<CompetitorData[]>(mockCompetitors);
 const [newCompetitorDomain, setNewCompetitorDomain] = useState("");
 const [showAddModal, setShowAddModal] = useState(false);

 const handleAddCompetitor = (e: React.FormEvent) => {
 e.preventDefault();
 if (!newCompetitorDomain.trim()) return;

 const domainName = newCompetitorDomain.trim().replace(/^https?:\/\//, "");
 const newComp: CompetitorData = {
 id: `comp-${Date.now()}`,
 name: domainName.split(".")[0].toUpperCase() + " Intelligence",
 domain: domainName,
 visibilityScore: Math.floor(Math.random() * 40) + 40,
 aiMentionsCount: Math.floor(Math.random() * 200) + 50,
 topEngine: "ChatGPT (GPT-4o)",
 gapStatus: "Tied",
 sentiment: "90% Positive",
 };

 setCompetitors([newComp, ...competitors]);
 setNewCompetitorDomain("");
 setShowAddModal(false);
 };

 const filteredCompetitors = competitors.filter(
 (c) =>
 c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
 c.domain.toLowerCase().includes(searchQuery.toLowerCase())
 );

  return (
    <div className="p-4 sm:p-8 space-y-8 max-w-[1600px] mx-auto font-sans bg-background text-foreground min-h-screen transition-colors">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-border">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-burgundy border border-[#FF2D2D]/40 flex items-center justify-center shadow-xs shrink-0">
            <Users className="text-[#FF2D2D]" size={22} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
              Competitor Citation Benchmark
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 font-medium">
              Monitor rival brand mentions, AI share-of-voice gaps, and prompt dominance across generative search engines.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 rounded-lg bg-[#FF2D2D] hover:bg-[#FF3B3B] text-white px-5 py-3 text-xs font-bold shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 self-start sm:self-auto cursor-pointer"
        >
          <Plus size={16} />
          <span>Track New Competitor</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-card rounded-xl p-6 border border-border shadow-sm hover:border-[#FF2D2D]/40 transition-all hover:shadow-md">
          <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
            Your Brand AI Share
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#FF2D2D] mt-2 font-mono">
            34.8%
          </p>
          <p className="text-[11px] text-[#22C55E] font-semibold mt-1 flex items-center gap-1">
            <TrendingUp size={12} /> +14.2% higher than industry avg
          </p>
        </div>

        <div className="bg-card rounded-xl p-6 border border-border shadow-sm hover:border-[#FF2D2D]/40 transition-all hover:shadow-md">
          <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
            Tracked Competitors
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-foreground mt-2 font-mono">
            {competitors.length}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">Active domain profiles</p>
        </div>

        <div className="bg-card rounded-xl p-6 border border-border shadow-sm hover:border-[#FF2D2D]/40 transition-all hover:shadow-md">
          <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
            Top Rival Domain
          </p>
          <p className="text-xl font-bold text-foreground mt-2 truncate font-mono">
            apexsearch.com
          </p>
          <p className="text-[11px] text-[#FF2D2D] font-semibold mt-1">84.2% AI Visibility</p>
        </div>

        <div className="bg-card rounded-xl p-6 border border-border shadow-sm hover:border-[#FF2D2D]/40 transition-all hover:shadow-md">
          <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
            Citation Gap Advantage
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#22C55E] mt-2 font-mono">
            +18.0%
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">Net positive share of citations</p>
        </div>
      </div>

      {/* Competitors List Table */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border flex items-center justify-between flex-wrap gap-4 bg-muted-bg/50">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-3 text-muted-foreground" size={15} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search competitor domain..."
              className="w-full rounded-lg border border-border bg-card pl-9 pr-4 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#FF2D2D] focus:ring-2 focus:ring-[#FF2D2D]/20 transition-all"
            />
          </div>
          <span className="text-xs font-semibold text-muted-foreground">
            Showing {filteredCompetitors.length} competitors
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted-bg/80 border-b border-border text-muted-foreground font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Competitor Name</th>
                <th className="px-6 py-4">Domain</th>
                <th className="px-6 py-4">AI Visibility Score</th>
                <th className="px-6 py-4">Total Mentions</th>
                <th className="px-6 py-4">Primary AI Engine</th>
                <th className="px-6 py-4">Gap Benchmark</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border font-medium">
              {filteredCompetitors.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground">
                    No competitor domains found for "{searchQuery}"
                  </td>
                </tr>
              ) : (
                filteredCompetitors.map((comp) => (
                  <tr key={comp.id} className="hover:bg-muted-bg/60 transition-colors">
                    <td className="px-6 py-4 font-bold text-foreground">{comp.name}</td>
                    <td className="px-6 py-4 text-muted-foreground font-mono">{comp.domain}</td>
                    <td className="px-6 py-4">
                      <span className="font-extrabold text-[#FF2D2D] font-mono">{comp.visibilityScore}%</span>
                    </td>
                    <td className="px-6 py-4 font-bold text-foreground font-mono">{comp.aiMentionsCount}</td>
                    <td className="px-6 py-4">
                      <span className="bg-muted-bg text-foreground px-2.5 py-1 rounded-md font-mono text-[10px] border border-border font-bold">
                        {comp.topEngine}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full font-extrabold text-[11px] uppercase tracking-wider ${
                        comp.gapStatus === "Leading" ? "bg-burgundy text-[#FF2D2D] border border-[#FF2D2D]/40" :
                        comp.gapStatus === "Tied" ? "bg-amber-500/10 text-amber-500 border border-amber-500/30" :
                        "bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/30"
                      }`}>
                        {comp.gapStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <a
                        href={`https://${comp.domain}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#FF2D2D] font-bold hover:text-[#FF3B3B] hover:underline inline-flex items-center gap-1"
                      >
                        <span>Visit</span>
                        <ExternalLink size={12} />
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Competitor Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-card rounded-2xl border border-border max-w-md w-full p-6 shadow-2xl space-y-5 text-foreground">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-lg font-extrabold text-foreground">Track Competitor Domain</h3>
              <span className="w-2 h-2 rounded-full bg-[#FF2D2D] shadow-[0_0_8px_#FF2D2D]" />
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Enter the domain of a competitor to initiate real-time AI citation benchmarking across search platforms.
            </p>

            <form onSubmit={handleAddCompetitor} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-foreground mb-2 uppercase tracking-wider">
                  Competitor Website Domain
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. competitor.com"
                  value={newCompetitorDomain}
                  onChange={(e) => setNewCompetitorDomain(e.target.value)}
                  className="w-full rounded-lg border border-border bg-muted-bg px-4 py-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#FF2D2D] focus:ring-2 focus:ring-[#FF2D2D]/20 transition-all"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-lg text-xs font-semibold text-muted-foreground hover:bg-muted-bg hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#FF2D2D] hover:bg-[#FF3B3B] text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
                >
                  Start Tracking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
