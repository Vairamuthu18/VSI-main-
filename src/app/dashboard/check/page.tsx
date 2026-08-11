"use client";

import { useState } from "react";
import type { SerpResult, AIOResult, Location } from "@/types/search";
import type { AIOIntelligence } from "@/lib/llm";
import { LOCATIONS, classifyGap, PLATFORM_LABELS } from "@/types/search";
import CitationCard from "@/components/CitationCard";
import GapMetrics from "@/components/GapMetrics";
import type { CitationContent } from "@/app/api/citation-content/route";
import type { DomainRank } from "@/lib/serper";
import { normaliseDomain } from "@/lib/url-input";
import { Search, Zap, Globe, TrendingUp, AlertCircle, CheckCircle, XCircle, Loader2, MapPin } from "lucide-react";

interface Results {
 serp: SerpResult | null;
 aio: AIOResult | null;
 intelligence: AIOIntelligence | null;
}

type CitationMap = Record<string, CitationContent | "loading" | "error">;

const GAP_STYLES: Record<string, { border: string; bg: string; badge: string; dot: string }> = {
 aligned: { border: "border-[#22C55E]/30", bg: "bg-[#22C55E]/5", badge: "bg-[#22C55E]/10 text-[#22C55E]", dot: "bg-[#22C55E]" },
 ai_mentioned: { border: "border-blue-500/30", bg: "bg-blue-500/5", badge: "bg-blue-500/10 text-blue-400", dot: "bg-blue-400" },
 search_strong_ai_invisible:{ border: "border-[#FFD600]/30", bg: "bg-[#FFD600]/5", badge: "bg-[#FFD600]/10 text-[#FFD600]", dot: "bg-[#FFD600]" },
 weak_double_loss: { border: "border-primary/30", bg: "bg-primary/5", badge: "bg-primary/10 text-primary", dot: "bg-primary" },
 geo_invisible: { border: "border-[#FFD600]/30", bg: "bg-[#FFD600]/5", badge: "bg-[#FFD600]/10 text-[#FFD600]", dot: "bg-[#FFD600]" },
 seo_not_ranked: { border: "border-primary/30", bg: "bg-primary/5", badge: "bg-primary/10 text-primary", dot: "bg-primary" },
};

const getGapStyle = (label: string) => GAP_STYLES[label] ?? GAP_STYLES.weak_double_loss;

export default function QuickCheckPage() {
 const [keyword, setKeyword] = useState("");
 const [domain, setDomain] = useState("");
 const [brand, setBrand] = useState("");
 const [location, setLocation] = useState<Location>("ae");
 const [loading, setLoading] = useState(false);
 const [analyzing, setAnalyzing] = useState(false);
 const [error, setError] = useState<string | null>(null);
 const [results, setResults] = useState<Results | null>(null);
 const [citationMap, setCitationMap] = useState<CitationMap>({});
 const [serpRankings, setSerpRankings] = useState<DomainRank[]>([]);

 async function handleSubmit(e: React.FormEvent) {
 e.preventDefault();
 if (!keyword.trim() || !domain.trim()) return;

 const normalisedDomain = normaliseDomain(domain);
 if (!normalisedDomain) {
 setError("Enter a valid domain like example.com");
 return;
 }

 setLoading(true);
 setError(null);
 setResults(null);
 setCitationMap({});
 setSerpRankings([]);

 try {
 const payload = { keyword: keyword.trim(), domain: normalisedDomain.domain, brand: brand.trim(), location };

 const [rankRes, aioRes] = await Promise.all([
 fetch("/api/rank", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }),
 fetch("/api/aio", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }),
 ]);

 if (!rankRes.ok || !aioRes.ok) throw new Error("Failed to fetch results. Please try again.");

 const [serp, aio] = await Promise.all([rankRes.json(), aioRes.json()]);
 setResults({ serp, aio, intelligence: null });
 setLoading(false);

 if (aio?.citations?.length) {
 const top10Domains = aio.citations.slice(0, 10).map((c: { domain: string }) => c.domain);
 fetch("/api/serp-rankings", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ keyword: keyword.trim(), domains: top10Domains, location }),
 })
 .then((r) => r.ok ? r.json() : Promise.reject())
 .then((ranks: DomainRank[]) => setSerpRankings(ranks))
 .catch(() => {});
 }

 if (aio?.citations?.length) {
 const initialMap: CitationMap = {};
 aio.citations.forEach((c: { url: string }) => { initialMap[c.url] = "loading"; });
 setCitationMap(initialMap);

 aio.citations.forEach((c: { url: string; sourceName: string }) => {
 fetch("/api/citation-content", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ url: c.url, analyze: false }),
 })
 .then((r) => r.ok ? r.json() : Promise.reject())
 .then((data: CitationContent) => {
 setCitationMap((prev) => ({ ...prev, [c.url]: data }));
 })
 .catch(() => {
 setCitationMap((prev) => ({ ...prev, [c.url]: "error" }));
 });
 });
 }

 if (aio?.aioPresent && aio?.aioSnippet) {
 setAnalyzing(true);
 try {
 const analyzeRes = await fetch("/api/analyze", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({
 keyword: keyword.trim(),
 brand: brand.trim(),
 aioSnippet: aio.aioFullText ?? aio.aioSnippet,
 citedSources: aio.citedDomains,
 }),
 });
 if (analyzeRes.ok) {
 const intelligence = await analyzeRes.json();
 setResults((prev) => prev ? { ...prev, intelligence } : prev);
 }
 } finally {
 setAnalyzing(false);
 }
 }
 } catch (err) {
 setError(err instanceof Error ? err.message : "Something went wrong.");
 } finally {
 setLoading(false);
 }
 }

 const gap = results?.serp && results?.aio ? classifyGap(results.serp, results.aio) : null;
 const gapStyle = gap ? getGapStyle(gap.label) : null;

  return (
    <div className="min-h-[calc(100vh-60px)] bg-[#080707] p-3 sm:p-6 font-sans text-white">
      <div className="max-w-[1400px] mx-auto bg-[#100C0C] rounded-2xl p-6 lg:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.8)] border border-[rgba(255,255,255,0.10)] min-h-[calc(100vh-108px)]">

        {/* Page title */}
        <div className="flex items-center gap-3.5 mb-8">
          <div className="w-10 h-10 rounded-xl bg-[#250B0B] border border-[#FF2D2D]/40 flex items-center justify-center shadow-[0_0_15px_rgba(255,45,45,0.25)]">
            <Search className="w-5 h-5 text-[#FF2D2D]" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Quick Diagnostics & Keyword Intelligence</h1>
            <p className="text-xs text-[#A1A1AA] mt-0.5 font-medium">Check search rank & AI Mode visibility for any keyword</p>
          </div>
        </div>

        {/* Search form — dark card */}
        <form onSubmit={handleSubmit} className="bg-[#0D0909] border border-[rgba(255,255,255,0.10)] rounded-xl p-6 mb-8 shadow-inner">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-[11px] font-bold text-white mb-2 uppercase tracking-wider">Keyword</label>
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="e.g. best SEO agency dubai"
                required
                className="w-full bg-[#0E0A0A] border border-[rgba(255,255,255,0.12)] focus:border-[#FF2D2D] focus:ring-2 focus:ring-[#FF2D2D]/20 rounded-lg px-4 py-3 text-sm text-white placeholder:text-[#71717A] focus:outline-none transition-all shadow-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-white mb-2 uppercase tracking-wider">Domain</label>
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="e.g. unitedseo.ae"
                required
                className={`w-full bg-[#0E0A0A] border rounded-lg px-4 py-3 text-sm text-white placeholder:text-[#71717A] focus:outline-none transition-all shadow-xs ${
                  domain.trim() && !normaliseDomain(domain)
                    ? "border-[#FF2D2D] focus:border-[#FF2D2D]"
                    : "border-[rgba(255,255,255,0.12)] focus:border-[#FF2D2D] focus:ring-2 focus:ring-[#FF2D2D]/20"
                }`}
              />
              {domain.trim() && !normaliseDomain(domain) && (
                <p className="mt-1.5 text-xs text-[#FF2D2D]">Enter a domain like <span className="font-mono">example.com</span></p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-white mb-2 uppercase tracking-wider">Brand Name</label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. United SEO"
                className="w-full bg-[#0E0A0A] border border-[rgba(255,255,255,0.12)] focus:border-[#FF2D2D] focus:ring-2 focus:ring-[#FF2D2D]/20 rounded-lg px-4 py-3 text-sm text-white placeholder:text-[#71717A] focus:outline-none transition-all shadow-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-white mb-2 uppercase tracking-wider">Location</label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value as Location)}
                className="w-full bg-[#0E0A0A] border border-[rgba(255,255,255,0.12)] focus:border-[#FF2D2D] focus:ring-2 focus:ring-[#FF2D2D]/20 rounded-lg px-4 py-3 text-sm text-white focus:outline-none transition-all appearance-none font-medium"
              >
                {(Object.entries(LOCATIONS) as [Location, typeof LOCATIONS[Location]][]).map(([key, val]) => (
                  <option key={key} value={key} className="bg-[#100C0C] text-white">{val.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 bg-[#FF2D2D] hover:bg-[#FF3B3B] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold h-[50px] px-8 rounded-lg shadow-[0_0_20px_rgba(255,45,45,0.35)] hover:shadow-[0_0_30px_rgba(255,45,45,0.55)] transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Checking…</>
              ) : (
                <><Zap className="w-4 h-4" /> Run Quick Diagnostic</>
              )}
            </button>
            {analyzing && (
              <span className="flex items-center gap-2 text-xs font-semibold text-[#FF3B3B] animate-pulse">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Analysing with AI Engine…
              </span>
            )}
          </div>
        </form>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 bg-[#250B0B] border border-[#FF2D2D]/40 rounded-xl px-5 py-4 mb-6 text-sm text-[#FF3B3B]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Empty state */}
        {!results && !loading && !error && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#151010] border border-[rgba(255,255,255,0.10)] flex items-center justify-center mb-4 shadow-lg">
              <Search className="w-7 h-7 text-[#71717A]" />
            </div>
            <p className="text-[#A1A1AA] text-sm font-medium">Enter a keyword and domain above to run live diagnostic & AI visibility check</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-10 w-full max-w-xl">
              {[
                { icon: TrendingUp, label: "SERP Position", desc: "Where your client ranks on Google organic search" },
                { icon: Zap, label: "AI Mode", desc: "Is the brand cited inside generated AI answers?" },
                { icon: Globe, label: "Citations", desc: "Who is being cited instead as authority?" },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="bg-[#100C0C] border border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,45,45,0.35)] rounded-xl p-5 text-left transition-all hover:shadow-[0_0_20px_rgba(255,45,45,0.15)]">
                  <Icon className="w-5 h-5 text-[#FF2D2D] mb-3" />
                  <p className="text-xs font-bold text-white mb-1">{label}</p>
                  <p className="text-[11px] text-[#A1A1AA] leading-snug">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {results?.serp && results?.aio && gap && gapStyle && (
          <div className="space-y-6">

            {/* Gap classification banner */}
            <div className={`rounded-xl border ${gapStyle.border} bg-[#100C0C] px-6 py-4 flex items-center gap-4 shadow-lg`}>
              <div className={`w-3.5 h-3.5 rounded-full shrink-0 ${gapStyle.dot} shadow-[0_0_8px_currentColor]`} />
              <div>
                <p className="text-base font-bold text-white">{gap.title}</p>
                <p className="text-sm text-[#A1A1AA] mt-0.5">{gap.description}</p>
              </div>
              <span className={`ml-auto text-xs font-extrabold uppercase px-3.5 py-1 rounded-full border ${gapStyle.badge}`}>
                {gap.label.replace(/_/g, " ")}
              </span>
            </div>

            {/* SERP + AIO side by side */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* SERP card */}
              <div className="bg-[#100C0C] border border-[rgba(255,255,255,0.10)] rounded-xl p-6 space-y-4 shadow-md">
                <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.06)] pb-3">
                  <h3 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Google Organic Ranking</h3>
                  <TrendingUp className="w-4 h-4 text-[#FF2D2D]" />
                </div>

                {results.serp.position ? (
                  <div className="flex items-baseline gap-3">
                    <span className="text-5xl font-extrabold text-white tracking-tight">#{results.serp.position}</span>
                    <span className="text-sm font-semibold text-[#FF2D2D]">client position</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-[#FF2D2D]">
                    <XCircle className="w-5 h-5 shrink-0" />
                    <p className="text-sm font-medium">Not found in top 100 organic results</p>
                  </div>
                )}

                {results.serp.organicResults.length > 0 && (
                  <div className="space-y-2 pt-2">
                    {results.serp.organicResults.map((r) => (
                      <div
                        key={r.url}
                        className={`flex items-start gap-3 rounded-lg px-3.5 py-2.5 transition-colors ${
                          r.isClient ? "bg-[#250B0B] border border-[#FF2D2D]/40" : "bg-[#0D0909] border border-[rgba(255,255,255,0.06)]"
                        }`}
                      >
                        <span className={`shrink-0 mt-0.5 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-extrabold ${
                          r.isClient ? "bg-[#FF2D2D] text-white shadow-[0_0_8px_#FF2D2D]" : "bg-[#151010] text-[#A1A1AA]"
                        }`}>
                          {r.position}
                        </span>
                        <div className="min-w-0">
                          <p className={`text-xs font-bold truncate ${r.isClient ? "text-[#FF3B3B]" : "text-white"}`}>{r.title}</p>
                          <p className="text-[11px] text-[#A1A1AA] truncate">{r.domain}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {results.serp.serpFeatures.length > 0 && (
                  <div className="pt-2">
                    <p className="text-[11px] font-bold text-[#71717A] uppercase tracking-wider mb-2">SERP Features</p>
                    <div className="flex flex-wrap gap-2">
                      {results.serp.serpFeatures.map((f) => (
                        <span key={f} className="rounded-full bg-[#151010] border border-[rgba(255,255,255,0.10)] px-3 py-1 text-[11px] font-semibold text-[#A1A1AA]">
                          {f.replace(/_/g, " ")}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* AIO card */}
              <div className="bg-[#100C0C] border border-[rgba(255,255,255,0.10)] rounded-xl p-6 space-y-4 shadow-md">
                <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.06)] pb-3">
                  <h3 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">AI Search Mode Status</h3>
                  <Zap className="w-4 h-4 text-[#FF2D2D]" />
                </div>

                <div className="flex items-center gap-2.5">
                  <span className={`w-3 h-3 rounded-full ${results.aio.aioPresent ? "bg-[#FF2D2D] shadow-[0_0_10px_#FF2D2D]" : "bg-[#71717A]"}`} />
                  <span className="text-sm font-bold text-white">
                    {results.aio.aioPresent ? "AI Answer Mode Triggered" : "No AI Answer for this query"}
                  </span>
                </div>

                {results.aio.aioPresent && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className={`text-xs font-extrabold px-3 py-1.5 rounded-full border ${
                      results.aio.clientCited
                        ? "bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30"
                        : "bg-[#151010] text-[#71717A] border-[rgba(255,255,255,0.10)]"
                    }`}>
                      {results.aio.clientCited ? "✓ Cited as source" : "✗ Not a cited source"}
                    </span>
                    <span className={`text-xs font-extrabold px-3 py-1.5 rounded-full border ${
                      results.aio.mentionedInText
                        ? "bg-blue-500/10 text-blue-400 border-blue-500/30"
                        : "bg-[#151010] text-[#71717A] border-[rgba(255,255,255,0.10)]"
                    }`}>
                      {results.aio.mentionedInText ? "✓ Mentioned in text" : "✗ Not mentioned in text"}
                    </span>
                  </div>
                )}

                {results.aio.aioBlocks.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <p className="text-[11px] font-bold text-[#71717A] uppercase tracking-wider">AI Answer Preview</p>
                    <div className="bg-[#0D0909] border border-[rgba(255,255,255,0.06)] rounded-lg p-3.5 space-y-2 max-h-48 overflow-y-auto">
                      {results.aio.aioBlocks.map((block, i) => (
                        block.type === "paragraph" ? (
                          <p key={i} className="text-xs text-[#A1A1AA] leading-relaxed">{block.snippet}</p>
                        ) : block.type === "list" && block.list ? (
                          <ul key={i} className="space-y-1.5">
                            {block.list.map((item, j) => (
                              <li key={j} className="flex gap-2 text-xs text-[#A1A1AA]">
                                <span className="text-[#FF2D2D] font-bold shrink-0">•</span>
                                <span>{item.snippet}</span>
                              </li>
                            ))}
                          </ul>
                        ) : null
                      ))}
                    </div>
                  </div>
                )}

                {/* AI Intelligence */}
                {results.intelligence && (
                  <div className="space-y-3 pt-3 border-t border-[rgba(255,255,255,0.08)]">
                    <div className="bg-[#250B0B] border border-[#FF2D2D]/30 rounded-xl px-4 py-3">
                      <p className="text-[11px] text-[#FF2D2D] font-bold mb-1 uppercase tracking-wider">AI Insight</p>
                      <p className="text-xs text-white leading-relaxed">{results.intelligence.insight}</p>
                    </div>
                    <div className="bg-[#0D0909] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-3">
                      <p className="text-[11px] text-[#A1A1AA] font-bold mb-1 uppercase tracking-wider">Recommended Action</p>
                      <p className="text-xs text-[#A1A1AA] leading-relaxed">{results.intelligence.recommendedAction}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Gap Metrics */}
            {results.aio.aioPresent && (
              <GapMetrics serp={results.serp} aio={results.aio} serpRankings={serpRankings} />
            )}

            {/* Citations */}
            {results.aio.aioPresent && results.aio.citations.length > 0 && (
              <div className="bg-[#100C0C] border border-[rgba(255,255,255,0.10)] rounded-xl p-6 shadow-md">
                <div className="flex items-center justify-between mb-5 border-b border-[rgba(255,255,255,0.06)] pb-3">
                  <h3 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">AI Mode Citations</h3>
                  <span className="text-xs font-mono font-bold text-[#FF2D2D]">{results.aio.citations.length} sources cited</span>
                </div>
                <div className="space-y-3">
                  {results.aio.citations.map((c) => {
                    const cData = citationMap[c.url];
                    return (
                      <CitationCard
                        key={c.url}
                        citation={c}
                        keyword={keyword}
                        clientBrand={brand || domain}
                        preloaded={cData instanceof Object && cData !== null && typeof cData !== "string" ? cData as CitationContent : null}
                        loadingPreload={cData === "loading"}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
