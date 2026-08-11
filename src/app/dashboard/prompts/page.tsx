"use client";

import React, { useState } from "react";
import { 
 Terminal, Sparkles, Cpu, Edit3, Save, Plus, Play, CheckCircle2, RefreshCw, Layers
} from "lucide-react";

interface PromptTemplate {
 id: string;
 engine: string;
 name: string;
 template: string;
 variables: string[];
 lastUpdated: string;
 version: string;
 isActive: boolean;
}

const defaultPrompts: PromptTemplate[] = [
 {
 id: "prompt-1",
 engine: "Google AIO",
 name: "Search Overview Diagnostic Prompt",
 template: "Act as an expert search evaluator. Analyze the SERP for the keyword query '{keyword}' in the region '{location}'. Determine if '{client_domain}' is recommended or cited in the AI Overview.",
 variables: ["keyword", "location", "client_domain"],
 lastUpdated: "2026-07-20",
 version: "v2.4",
 isActive: true,
 },
 {
 id: "prompt-2",
 engine: "ChatGPT (GPT-4o)",
 name: "Generative Citation & Sentiment Evaluator",
 template: "Prompt: What are the top providers for {keyword}? In your answer, analyze whether {client_domain} or its competitors ({competitors}) are cited.",
 variables: ["keyword", "client_domain", "competitors"],
 lastUpdated: "2026-07-19",
 version: "v1.8",
 isActive: true,
 },
 {
 id: "prompt-3",
 engine: "Gemini 1.5 Pro",
 name: "GEO Grounding & Source Citation Audit",
 template: "Perform a web grounding check for '{keyword}'. Extract all source URLs provided in the response and verify if '{client_domain}' is listed.",
 variables: ["keyword", "client_domain"],
 lastUpdated: "2026-07-18",
 version: "v3.1",
 isActive: true,
 },
 {
 id: "prompt-4",
 engine: "Perplexity AI",
 name: "Live Web Citation Audit",
 template: "Search for '{keyword}' and summarize top recommendations. List explicit citation links and note position of '{client_domain}'.",
 variables: ["keyword", "client_domain"],
 lastUpdated: "2026-07-15",
 version: "v1.2",
 isActive: true,
 },
];

export default function PromptsPage() {
 const [prompts, setPrompts] = useState<PromptTemplate[]>(defaultPrompts);
 const [selectedPrompt, setSelectedPrompt] = useState<PromptTemplate>(defaultPrompts[0]);
 const [editedTemplate, setEditedTemplate] = useState(defaultPrompts[0].template);
 const [savedSuccess, setSavedSuccess] = useState(false);

 const handleSelectPrompt = (prompt: PromptTemplate) => {
 setSelectedPrompt(prompt);
 setEditedTemplate(prompt.template);
 setSavedSuccess(false);
 };

 const handleSavePrompt = () => {
 setPrompts((prev) =>
 prev.map((p) =>
 p.id === selectedPrompt.id
 ? { ...p, template: editedTemplate, lastUpdated: new Date().toISOString().split("T")[0] }
 : p
 )
 );
 setSavedSuccess(true);
 setTimeout(() => setSavedSuccess(false), 3000);
 };

  return (
    <div className="p-4 sm:p-8 space-y-8 max-w-[1600px] mx-auto font-sans bg-[#080707] text-white min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[rgba(255,255,255,0.10)]">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#250B0B] border border-[#FF2D2D]/40 flex items-center justify-center shadow-[0_0_15px_rgba(255,45,45,0.25)] shrink-0">
            <Terminal className="text-[#FF2D2D]" size={22} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              AI Prompt Management
            </h1>
            <p className="text-xs sm:text-sm text-[#A1A1AA] mt-0.5 font-medium">
              Configure system prompts and evaluation templates for Google AIO, ChatGPT, Gemini, and Perplexity.
            </p>
          </div>
        </div>

        <button
          onClick={handleSavePrompt}
          className="flex items-center gap-2 rounded-lg bg-[#FF2D2D] hover:bg-[#FF3B3B] text-white px-5 py-3 text-xs font-bold shadow-[0_0_20px_rgba(255,45,45,0.35)] hover:shadow-[0_0_30px_rgba(255,45,45,0.55)] transition-all hover:-translate-y-0.5 self-start sm:self-auto cursor-pointer"
        >
          <Save size={16} />
          <span>Save Changes</span>
        </button>
      </div>

      {savedSuccess && (
        <div className="rounded-xl bg-[#22C55E]/10 border border-[#22C55E]/30 p-4 flex items-center gap-2.5 text-[#22C55E] text-xs font-bold shadow-md">
          <CheckCircle2 size={16} />
          <span>Prompt template successfully saved and updated to latest version!</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Prompts List Sidebar (4 Cols) */}
        <div className="lg:col-span-4 space-y-3">
          <h2 className="text-xs font-bold text-[#71717A] uppercase tracking-wider px-1">
            Engine Templates
          </h2>

          <div className="space-y-3">
            {prompts.map((p) => {
              const active = p.id === selectedPrompt.id;
              return (
                <button
                  key={p.id}
                  onClick={() => handleSelectPrompt(p)}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                    active
                      ? "bg-[#FF2D2D] border-[#FF2D2D] text-white shadow-[0_0_20px_rgba(255,45,45,0.3)]"
                      : "bg-[#100C0C] border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,45,45,0.35)] text-white hover:bg-[#151010]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded ${
                      active ? "bg-white/20 text-white" : "bg-[#0D0909] text-[#A1A1AA] border border-[rgba(255,255,255,0.10)]"
                    }`}>
                      {p.engine}
                    </span>
                    <span className={`text-[10px] font-mono font-bold ${active ? "text-white/80" : "text-[#71717A]"}`}>{p.version}</span>
                  </div>
                  <p className={`text-xs font-extrabold ${active ? "text-white" : "text-white"}`}>{p.name}</p>
                  <p className={`text-[11px] mt-1.5 line-clamp-2 ${active ? "text-white/90" : "text-[#A1A1AA]"}`}>
                    {p.template}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Prompt Editor & Simulator (8 Cols) */}
        <div className="lg:col-span-8 bg-[#100C0C] rounded-xl border border-[rgba(255,255,255,0.10)] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.8)] space-y-6">
          <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.08)] pb-4">
            <div>
              <span className="text-xs font-extrabold text-[#FF2D2D] uppercase tracking-wider">
                {selectedPrompt.engine}
              </span>
              <h2 className="text-lg font-extrabold text-white mt-0.5">
                {selectedPrompt.name}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-[#A1A1AA] bg-[#0D0909] border border-[rgba(255,255,255,0.10)] px-3 py-1 rounded-lg">
                Version: {selectedPrompt.version}
              </span>
            </div>
          </div>

          {/* Template Variables Pills */}
          <div>
            <label className="block text-xs font-bold text-[#71717A] uppercase tracking-wider mb-2.5">
              Supported Prompt Variables
            </label>
            <div className="flex flex-wrap gap-2">
              {selectedPrompt.variables.map((v) => (
                <span
                  key={v}
                  className="bg-[#0D0909] text-[#FF2D2D] font-mono text-xs font-bold px-3 py-1.5 rounded-lg border border-[#FF2D2D]/30 shadow-xs"
                >
                  {`{${v}}`}
                </span>
              ))}
            </div>
          </div>

          {/* Code Textarea Editor */}
          <div>
            <label className="block text-xs font-bold text-[#71717A] uppercase tracking-wider mb-2.5">
              Prompt Instructions & System Persona
            </label>
            <textarea
              rows={8}
              value={editedTemplate}
              onChange={(e) => setEditedTemplate(e.target.value)}
              className="w-full rounded-xl border border-[rgba(255,255,255,0.12)] bg-[#0E0A0A] p-4 font-mono text-xs text-white focus:outline-none focus:border-[#FF2D2D] focus:ring-2 focus:ring-[#FF2D2D]/20 shadow-inner leading-relaxed"
            />
          </div>

          {/* Test Run Simulator */}
          <div className="p-4 rounded-xl bg-[#0D0909] border border-[rgba(255,255,255,0.10)] flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-xs font-extrabold text-white">Run Prompt Test Diagnostic</p>
              <p className="text-[11px] text-[#A1A1AA] mt-0.5">Simulate this prompt against a test keyword query</p>
            </div>

            <button
              onClick={() => alert("Prompt test diagnostic executed cleanly!")}
              className="flex items-center gap-2 rounded-lg bg-[#151010] border border-[rgba(255,255,255,0.12)] hover:border-[#FF2D2D] hover:bg-[#FF2D2D] text-white px-4 py-2.5 text-xs font-bold transition-all cursor-pointer"
            >
              <Play size={14} />
              <span>Simulate Run</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
