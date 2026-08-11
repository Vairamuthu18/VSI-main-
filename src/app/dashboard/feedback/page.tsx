"use client";

import React, { useState } from "react";
import { MessageSquare, Send, CheckCircle2, Star, ThumbsUp, Filter, Search } from "lucide-react";

interface FeedbackItem {
 id: string;
 category: "Feature Request" | "Bug Report" | "UX Improvement";
 subject: string;
 message: string;
 author: string;
 createdAt: string;
 status: "Open" | "In Review" | "Resolved";
 upvotes: number;
}

const initialFeedback: FeedbackItem[] = [
 {
 id: "fb-1",
 category: "Feature Request",
 subject: "Add Claude 3.5 Sonnet Citations",
 message: "Would love to track citation links returned in Claude 3.5 Sonnet generative answers alongside ChatGPT.",
 author: "agency@valgrow.com",
 createdAt: "2026-07-21",
 status: "In Review",
 upvotes: 24,
 },
 {
 id: "fb-2",
 category: "UX Improvement",
 subject: "Dark Mode Contrast for Trajectory Chart",
 message: "The trajectory chart looks great in dark mode! Could we increase line width for winning citations?",
 author: "client@acme.com",
 createdAt: "2026-07-20",
 status: "Resolved",
 upvotes: 12,
 },
 {
 id: "fb-3",
 category: "Bug Report",
 subject: "PDF Report Title Overflow",
 message: "When exporting PDF for clients with long company names, title wraps onto second page.",
 author: "support@agency.org",
 createdAt: "2026-07-18",
 status: "Open",
 upvotes: 7,
 },
];

export default function FeedbackPage() {
 const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>(initialFeedback);
 const [subject, setSubject] = useState("");
 const [message, setMessage] = useState("");
 const [category, setCategory] = useState<FeedbackItem["category"]>("Feature Request");
 const [submitted, setSubmitted] = useState(false);

 const handleSubmitFeedback = (e: React.FormEvent) => {
 e.preventDefault();
 if (!subject.trim() || !message.trim()) return;

 const newItem: FeedbackItem = {
 id: `fb-${Date.now()}`,
 category,
 subject: subject.trim(),
 message: message.trim(),
 author: "you@agency.com",
 createdAt: new Date().toISOString().split("T")[0],
 status: "Open",
 upvotes: 1,
 };

 setFeedbackList([newItem, ...feedbackList]);
 setSubject("");
 setMessage("");
 setSubmitted(true);
 setTimeout(() => setSubmitted(false), 4000);
 };

 const handleUpvote = (id: string) => {
 setFeedbackList((prev) =>
 prev.map((item) => (item.id === id ? { ...item, upvotes: item.upvotes + 1 } : item))
 );
 };

 return (
    <div className="p-4 sm:p-8 space-y-8 max-w-[1600px] mx-auto font-sans bg-[#080707] text-white min-h-screen">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[rgba(255,255,255,0.10)]">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#250B0B] border border-[#FF2D2D]/40 flex items-center justify-center shadow-[0_0_15px_rgba(255,45,45,0.25)] shrink-0">
            <MessageSquare className="text-[#FF2D2D]" size={22} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Feedback & Product Requests
            </h1>
            <p className="text-xs sm:text-sm text-[#A1A1AA] mt-0.5 font-medium">
              Submit product feedback, request new AI engine integrations, and upvote agency feature suggestions.
            </p>
          </div>
        </div>
      </div>

      {submitted && (
        <div className="rounded-xl bg-[#22C55E]/10 border border-[#22C55E]/30 p-4 flex items-center gap-2.5 text-[#22C55E] text-xs font-bold shadow-md">
          <CheckCircle2 size={16} />
          <span>Thank you! Your feedback has been submitted to the product team.</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Submit Form (5 Cols) */}
        <div className="lg:col-span-5 bg-[#100C0C] rounded-xl border border-[rgba(255,255,255,0.10)] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.8)] space-y-5">
          <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.08)] pb-3">
            <h2 className="text-base font-extrabold text-white">Submit New Feedback</h2>
            <span className="w-2 h-2 rounded-full bg-[#FF2D2D] shadow-[0_0_8px_#FF2D2D]" />
          </div>

          <form onSubmit={handleSubmitFeedback} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#71717A] uppercase tracking-wider mb-2">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as FeedbackItem["category"])}
                className="w-full rounded-lg border border-[rgba(255,255,255,0.12)] bg-[#0E0A0A] px-4 py-3 text-xs text-white focus:outline-none focus:border-[#FF2D2D] focus:ring-2 focus:ring-[#FF2D2D]/20 transition-all font-medium"
              >
                <option value="Feature Request" className="bg-[#100C0C]">Feature Request</option>
                <option value="Bug Report" className="bg-[#100C0C]">Bug Report</option>
                <option value="UX Improvement" className="bg-[#100C0C]">UX Improvement</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#71717A] uppercase tracking-wider mb-2">
                Subject Title
              </label>
              <input
                type="text"
                required
                placeholder="Brief summary of your feedback..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-lg border border-[rgba(255,255,255,0.12)] bg-[#0E0A0A] px-4 py-3 text-xs text-white placeholder:text-[#71717A] focus:outline-none focus:border-[#FF2D2D] focus:ring-2 focus:ring-[#FF2D2D]/20 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#71717A] uppercase tracking-wider mb-2">
                Detailed Explanation
              </label>
              <textarea
                rows={5}
                required
                placeholder="Describe how this feature will improve your workflow..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-lg border border-[rgba(255,255,255,0.12)] bg-[#0E0A0A] p-4 text-xs text-white placeholder:text-[#71717A] focus:outline-none focus:border-[#FF2D2D] focus:ring-2 focus:ring-[#FF2D2D]/20 transition-all leading-relaxed"
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#FF2D2D] hover:bg-[#FF3B3B] text-white px-5 py-3 text-xs font-bold shadow-[0_0_20px_rgba(255,45,45,0.35)] hover:shadow-[0_0_30px_rgba(255,45,45,0.55)] transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              <Send size={15} />
              <span>Submit Feedback</span>
            </button>
          </form>
        </div>

        {/* Existing Feedback Board (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.08)] pb-3">
            <h2 className="text-base font-extrabold text-white">Community & Agency Requests</h2>
            <span className="text-xs font-bold text-[#A1A1AA]">{feedbackList.length} items</span>
          </div>

          <div className="space-y-3.5">
            {feedbackList.map((item) => (
              <div
                key={item.id}
                className="bg-[#100C0C] rounded-xl border border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,45,45,0.35)] p-5 shadow-[0_8px_30px_rgba(0,0,0,0.8)] hover:shadow-[0_0_20px_rgba(255,45,45,0.15)] flex items-start gap-4 transition-all duration-200"
              >
                <button
                  onClick={() => handleUpvote(item.id)}
                  className="flex flex-col items-center justify-center rounded-xl bg-[#0D0909] hover:bg-[#250B0B] hover:text-[#FF2D2D] hover:border-[#FF2D2D]/40 border border-[rgba(255,255,255,0.10)] px-3.5 py-2.5 text-[#A1A1AA] transition-all shrink-0 cursor-pointer"
                >
                  <ThumbsUp size={14} />
                  <span className="text-xs font-extrabold mt-1 font-mono">{item.upvotes}</span>
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#250B0B] text-[#FF2D2D] border border-[#FF2D2D]/40">
                      {item.category}
                    </span>
                    <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded border ${
                      item.status === "Resolved" ? "bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30" :
                      item.status === "In Review" ? "bg-blue-500/10 text-blue-400 border-blue-500/30" :
                      "bg-[#0D0909] text-[#A1A1AA] border-[rgba(255,255,255,0.10)]"
                    }`}>
                      {item.status}
                    </span>
                  </div>

                  <h3 className="text-sm font-extrabold text-white">{item.subject}</h3>
                  <p className="text-xs text-[#A1A1AA] mt-1 leading-relaxed">{item.message}</p>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-[#71717A] font-medium pt-2 border-t border-[rgba(255,255,255,0.06)]">
                    <span>Submitted by <strong className="text-[#A1A1AA]">{item.author}</strong></span>
                    <span className="font-mono">{item.createdAt}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
 );
}
