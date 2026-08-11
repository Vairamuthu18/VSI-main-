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
    <div className="p-4 sm:p-8 space-y-8 max-w-[1600px] mx-auto font-sans bg-background text-foreground min-h-screen transition-colors">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-border">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-burgundy border border-[#FF2D2D]/40 flex items-center justify-center shadow-xs shrink-0">
            <MessageSquare className="text-[#FF2D2D]" size={22} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
              Feedback & Product Requests
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 font-medium">
              Submit product feedback, request new AI engine integrations, and upvote agency feature suggestions.
            </p>
          </div>
        </div>
      </div>

      {submitted && (
        <div className="rounded-xl bg-[#22C55E]/10 border border-[#22C55E]/30 p-4 flex items-center gap-2.5 text-[#22C55E] text-xs font-bold shadow-sm">
          <CheckCircle2 size={16} />
          <span>Thank you! Your feedback has been submitted to the product team.</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Submit Form (5 Cols) */}
        <div className="lg:col-span-5 bg-card rounded-xl border border-border p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-base font-extrabold text-foreground">Submit New Feedback</h2>
            <span className="w-2 h-2 rounded-full bg-[#FF2D2D] shadow-xs" />
          </div>

          <form onSubmit={handleSubmitFeedback} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as FeedbackItem["category"])}
                className="w-full rounded-lg border border-border bg-muted-bg px-4 py-3 text-xs text-foreground focus:outline-none focus:border-[#FF2D2D] focus:ring-2 focus:ring-[#FF2D2D]/20 transition-all font-medium"
              >
                <option value="Feature Request" className="bg-card text-foreground">Feature Request</option>
                <option value="Bug Report" className="bg-card text-foreground">Bug Report</option>
                <option value="UX Improvement" className="bg-card text-foreground">UX Improvement</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                Subject Title
              </label>
              <input
                type="text"
                required
                placeholder="Brief summary of your feedback..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-lg border border-border bg-muted-bg px-4 py-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#FF2D2D] focus:ring-2 focus:ring-[#FF2D2D]/20 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                Detailed Explanation
              </label>
              <textarea
                rows={5}
                required
                placeholder="Describe how this feature will improve your workflow..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-lg border border-border bg-muted-bg p-4 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#FF2D2D] focus:ring-2 focus:ring-[#FF2D2D]/20 transition-all leading-relaxed"
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#FF2D2D] hover:bg-[#FF3B3B] text-white px-5 py-3 text-xs font-bold shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              <Send size={15} />
              <span>Submit Feedback</span>
            </button>
          </form>
        </div>

        {/* Existing Feedback Board (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-base font-extrabold text-foreground">Community & Agency Requests</h2>
            <span className="text-xs font-bold text-muted-foreground">{feedbackList.length} items</span>
          </div>

          <div className="space-y-3.5">
            {feedbackList.map((item) => (
              <div
                key={item.id}
                className="bg-card rounded-xl border border-border hover:border-[#FF2D2D]/40 p-5 shadow-sm hover:shadow-md flex items-start gap-4 transition-all duration-200"
              >
                <button
                  onClick={() => handleUpvote(item.id)}
                  className="flex flex-col items-center justify-center rounded-xl bg-muted-bg hover:bg-burgundy hover:text-[#FF2D2D] hover:border-[#FF2D2D]/40 border border-border px-3.5 py-2.5 text-muted-foreground transition-all shrink-0 cursor-pointer"
                >
                  <ThumbsUp size={14} />
                  <span className="text-xs font-extrabold mt-1 font-mono">{item.upvotes}</span>
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded bg-burgundy text-[#FF2D2D] border border-[#FF2D2D]/40">
                      {item.category}
                    </span>
                    <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded border ${
                      item.status === "Resolved" ? "bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30" :
                      item.status === "In Review" ? "bg-blue-500/10 text-blue-500 border-blue-500/30" :
                      "bg-muted-bg text-muted-foreground border-border"
                    }`}>
                      {item.status}
                    </span>
                  </div>

                  <h3 className="text-sm font-extrabold text-foreground">{item.subject}</h3>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{item.message}</p>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground font-medium pt-2 border-t border-border">
                    <span>Submitted by <strong className="text-foreground">{item.author}</strong></span>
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
