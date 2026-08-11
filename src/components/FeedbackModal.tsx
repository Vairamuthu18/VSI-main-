"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import {
  X, Bold, Italic, Underline, List, ListOrdered,
  Link2, Code2, Quote, Minus, Paperclip, Loader2,
  CheckCircle2, AlertCircle,
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

// ─── Types ────────────────────────────────────────────────────────────────────

interface EmojiOption {
  emoji: string;
  label: string;
  value: number;
}

const EMOJI_OPTIONS: EmojiOption[] = [
  { emoji: "😡", label: "Very Poor",  value: 1 },
  { emoji: "😕", label: "Poor",       value: 2 },
  { emoji: "😐", label: "Average",    value: 3 },
  { emoji: "🙂", label: "Good",       value: 4 },
  { emoji: "😍", label: "Excellent",  value: 5 },
];

const MAX_FILE_SIZE   = 10 * 1024 * 1024;
const ACCEPTED_TYPES  = ["image/png", "image/jpeg", "application/pdf", "text/plain"];
const ACCEPTED_EXTS   = ".png,.jpg,.jpeg,.pdf,.txt";

// ─── Toast ────────────────────────────────────────────────────────────────────

function Toast({
  message,
  type,
  onDismiss,
}: {
  message: string;
  type: "success" | "error";
  onDismiss: () => void;
}) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 4500);
    return () => clearTimeout(t);
  }, [onDismiss]);

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={[
        "fixed bottom-6 right-6 z-[9999] flex items-center gap-3",
        "rounded-2xl px-4 py-3.5 shadow-2xl border text-sm font-semibold",
        type === "success"
          ? "bg-emerald-500 border-emerald-400 text-white"
          : "bg-red-500   border-red-400   text-white",
      ].join(" ")}
      style={{ animation: "toastIn 300ms cubic-bezier(.22,1,.36,1) both" }}
    >
      {type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
      <span>{message}</span>
      <button onClick={onDismiss} className="ml-1 opacity-80 hover:opacity-100 transition-opacity" aria-label="Dismiss">
        <X size={14} />
      </button>
    </div>
  );
}

// ─── Toolbar Button ───────────────────────────────────────────────────────────

function ToolbarBtn({
  onClick,
  title,
  children,
}: {
  onClick: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      tabIndex={0}
      className="h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted-bg transition-all duration-150"
    >
      {children}
    </button>
  );
}

// ─── Main Modal ───────────────────────────────────────────────────────────────

export interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

export default function FeedbackModal({ open, onClose }: FeedbackModalProps) {
  const pathname        = usePathname();
  const { resolvedTheme } = useTheme();

  const [rating,        setRating]        = useState<number | null>(null);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [comment,       setComment]       = useState("");
  const [attachment,    setAttachment]    = useState<File | null>(null);
  const [fileError,     setFileError]     = useState<string | null>(null);
  const [submitting,    setSubmitting]    = useState(false);
  const [toast,         setToast]         = useState<{ message: string; type: "success" | "error" } | null>(null);

  const textareaRef  = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const overlayRef   = useRef<HTMLDivElement>(null);
  const closeBtnRef  = useRef<HTMLButtonElement>(null);

  // ── Reset on open ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!open) {
      setRating(null);
      setHoveredRating(null);
      setComment("");
      setAttachment(null);
      setFileError(null);
      setSubmitting(false);
    } else {
      setTimeout(() => closeBtnRef.current?.focus(), 60);
    }
  }, [open]);

  // ── ESC to close ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [open, onClose]);

  // ── Body scroll lock ─────────────────────────────────────────────────────
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // ── Focus trap ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (!open) return;
    const modal = document.getElementById("vsi-feedback-modal");
    if (!modal) return;
    const getFocusable = () =>
      Array.from(
        modal.querySelectorAll<HTMLElement>(
          'button:not([disabled]),textarea,input,[tabindex]:not([tabindex="-1"])'
        )
      );
    const h = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const els = getFocusable();
      const first = els[0];
      const last  = els[els.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last)  { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [open]);

  // ── Toolbar helpers ──────────────────────────────────────────────────────
  const wrapSelection = useCallback((before: string, after = before) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const sel = value.slice(s, e);
    const next = value.slice(0, s) + before + sel + after + value.slice(e);
    setComment(next);
    setTimeout(() => {
      ta.focus();
      ta.setSelectionRange(s + before.length, s + before.length + sel.length);
    }, 0);
  }, []);

  const insertAtLineStart = useCallback((prefix: string) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const { selectionStart: s, value } = ta;
    const ls = value.lastIndexOf("\n", s - 1) + 1;
    const next = value.slice(0, ls) + prefix + value.slice(ls);
    setComment(next);
    setTimeout(() => { ta.focus(); ta.setSelectionRange(s + prefix.length, s + prefix.length); }, 0);
  }, []);

  const insertHR = useCallback(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    const s = ta.selectionStart;
    setComment((v) => v.slice(0, s) + "\n\n---\n\n" + v.slice(s));
    setTimeout(() => ta.focus(), 0);
  }, []);

  const insertLink = useCallback(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const sel  = value.slice(s, e) || "link text";
    const url  = prompt("Enter URL:");
    if (!url) return;
    const rep  = `[${sel}](${url})`;
    setComment(value.slice(0, s) + rep + value.slice(e));
    setTimeout(() => ta.focus(), 0);
  }, []);

  // ── File upload ──────────────────────────────────────────────────────────
  const handleFile = (file?: File | null) => {
    setFileError(null);
    if (!file) { setAttachment(null); return; }
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setFileError("Unsupported file. Please upload PNG, JPG, JPEG, PDF, or TXT.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setFileError("File too large. Maximum size is 10 MB.");
      return;
    }
    setAttachment(file);
  };

  // ── Submit ───────────────────────────────────────────────────────────────
  const canSubmit = rating !== null && comment.trim().length >= 4 && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);

    try {
      const browser  = typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 300) : "";
      const device   = /Mobile|Android|iPhone|iPad/i.test(browser) ? "mobile" : "desktop";
      const screen   = typeof window !== "undefined" ? `${window.screen.width}x${window.screen.height}` : "";
      const viewport = typeof window !== "undefined" ? `${window.innerWidth}x${window.innerHeight}` : "";
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const os       = (() => {
        if (/Windows/.test(browser))      return "Windows";
        if (/Mac OS/.test(browser))       return "macOS";
        if (/Android/.test(browser))      return "Android";
        if (/iPhone|iPad/.test(browser))  return "iOS";
        if (/Linux/.test(browser))        return "Linux";
        return "Other";
      })();

      let attachmentName: string | null = null;
      let attachmentData: string | null = null;
      if (attachment) {
        attachmentName = attachment.name;
        attachmentData = await new Promise<string>((res, rej) => {
          const reader = new FileReader();
          reader.onload  = () => res(reader.result as string);
          reader.onerror = rej;
          reader.readAsDataURL(attachment);
        });
      }

      const payload = {
        rating,
        comment:         comment.trim(),
        attachment_name: attachmentName,
        attachment_data: attachmentData,
        page:            pathname,
        browser,
        device,
        os,
        screen,
        viewport,
        timezone,
        theme:           resolvedTheme,
        timestamp:       new Date().toISOString(),
      };

      const res  = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({})) as { error?: string };

      if (!res.ok) {
        setToast({ message: data.error ?? "Unable to submit feedback. Please try again.", type: "error" });
        return;
      }

      setToast({ message: "Thank you! Your feedback has been submitted successfully.", type: "success" });
      onClose();
    } catch {
      setToast({ message: "Unable to submit feedback. Please try again.", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Toast lives outside modal so it persists after close */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onDismiss={() => setToast(null)}
        />
      )}

      {open && (
        <div
          ref={overlayRef}
          className="fixed inset-0 z-[200] flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}
          onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
          aria-modal="true"
          role="dialog"
          aria-label="Send feedback"
        >
          <div
            id="vsi-feedback-modal"
            className="w-full bg-card border border-border shadow-2xl flex flex-col overflow-hidden"
            style={{
              maxWidth: "520px",
              borderRadius: "20px",
              animation: "vsi-fm-scale 220ms cubic-bezier(0.34,1.56,0.64,1) both",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* ── Header ──────────────────────────────────────────────── */}
            <div className="flex items-center justify-between px-7 pt-6 pb-5 border-b border-[rgba(255,255,255,0.08)] bg-[#100C0C]">
              <h2 className="text-lg font-extrabold text-white tracking-tight">Feedback</h2>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close feedback modal"
                className="h-8 w-8 rounded-lg flex items-center justify-center text-[#71717A] hover:text-white hover:bg-[#151010] transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* ── Scrollable Body ─────────────────────────────────────── */}
            <div
              className="px-7 py-5 space-y-6 overflow-y-auto custom-scrollbar bg-[#100C0C] text-white"
              style={{ maxHeight: "calc(100dvh - 180px)" }}
            >
              {/* ─ Emoji Rating ──────────────────────────────────────── */}
              <div>
                <p className="text-sm sm:text-base font-extrabold text-white leading-snug">
                  How would you rate your experience with SearchIntel?
                </p>
                <p className="text-xs text-[#A1A1AA] mt-1 font-medium">
                  Your feedback helps us improve SearchIntel for everyone.
                </p>

                <div
                  className="flex items-center gap-2.5 mt-4"
                  role="radiogroup"
                  aria-label="Experience rating"
                >
                  {EMOJI_OPTIONS.map((opt) => {
                    const sel = rating === opt.value;
                    const hov = hoveredRating === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={sel}
                        aria-label={opt.label}
                        title={opt.label}
                        onClick={() => setRating(opt.value)}
                        onMouseEnter={() => setHoveredRating(opt.value)}
                        onMouseLeave={() => setHoveredRating(null)}
                        className="flex flex-col items-center gap-1.5 outline-none cursor-pointer"
                      >
                        <span
                          className="flex items-center justify-center rounded-xl cursor-pointer transition-all duration-150 border"
                          style={{
                            fontSize: "26px",
                            lineHeight: 1,
                            padding: "10px",
                            transform: sel || hov ? "scale(1.15)" : "scale(1)",
                            borderColor: sel ? "#FF2D2D" : hov ? "rgba(255,45,45,0.4)" : "rgba(255,255,255,0.08)",
                            boxShadow: sel
                              ? "0 0 15px rgba(255,45,45,0.35)"
                              : hov
                              ? "0 0 10px rgba(255,45,45,0.2)"
                              : "none",
                            background: sel
                              ? "#250B0B"
                              : hov
                              ? "#151010"
                              : "#0D0909",
                          }}
                        >
                          {opt.emoji}
                        </span>
                        <span
                          className="text-[10px] font-bold transition-colors"
                          style={{ color: sel ? "#FF2D2D" : "#71717A" }}
                        >
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ─ Comment ───────────────────────────────────────────── */}
              <div>
                <label htmlFor="vsi-feedback-comment" className="block text-xs font-bold text-[#71717A] uppercase tracking-wider mb-2">
                  Your feedback
                </label>

                {/* Rich Toolbar */}
                <div className="flex items-center gap-0.5 flex-wrap px-2 py-1.5 bg-[#0D0909] rounded-t-xl border border-[rgba(255,255,255,0.10)] border-b-0">
                  <ToolbarBtn onClick={() => wrapSelection("**")}  title="Bold">       <Bold         size={12} /></ToolbarBtn>
                  <ToolbarBtn onClick={() => wrapSelection("_")}   title="Italic">     <Italic       size={12} /></ToolbarBtn>
                  <ToolbarBtn onClick={() => wrapSelection("__")}  title="Underline">  <Underline    size={12} /></ToolbarBtn>
                  <div className="w-px h-4 bg-[rgba(255,255,255,0.10)] mx-1" aria-hidden />
                  <ToolbarBtn onClick={() => insertAtLineStart("- ")}  title="Bullet List">    <List         size={12} /></ToolbarBtn>
                  <ToolbarBtn onClick={() => insertAtLineStart("1. ")} title="Numbered List">  <ListOrdered  size={12} /></ToolbarBtn>
                  <ToolbarBtn onClick={insertLink}                 title="Insert Link"> <Link2        size={12} /></ToolbarBtn>
                  <div className="w-px h-4 bg-[rgba(255,255,255,0.10)] mx-1" aria-hidden />
                  <ToolbarBtn onClick={() => wrapSelection("`")}   title="Code">        <Code2        size={12} /></ToolbarBtn>
                  <ToolbarBtn onClick={() => insertAtLineStart("> ")} title="Quote">   <Quote        size={12} /></ToolbarBtn>
                  <ToolbarBtn onClick={insertHR}                   title="Divider">    <Minus        size={12} /></ToolbarBtn>
                </div>

                <textarea
                  id="vsi-feedback-comment"
                  ref={textareaRef}
                  value={comment}
                  onChange={(e) => {
                    if (e.target.value.length <= 2000) setComment(e.target.value);
                  }}
                  placeholder="Tell us what you liked, what didn't work, or how we can improve..."
                  rows={5}
                  aria-describedby="vsi-char-count"
                  className="w-full rounded-b-xl border border-[rgba(255,255,255,0.12)] bg-[#0E0A0A] px-4 py-3 text-xs text-white placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#FF2D2D]/20 focus:border-[#FF2D2D] resize-none transition-all font-medium"
                />

                <div className="flex items-center justify-between mt-1.5" id="vsi-char-count">
                  <span className="text-[11px] text-[#71717A] font-mono">
                    {comment.length > 0 && comment.trim().length < 4 && (
                      <span className="text-[#FF2D2D] font-bold">
                        {4 - comment.trim().length} more character{4 - comment.trim().length !== 1 ? "s" : ""} needed ·{" "}
                      </span>
                    )}
                    {comment.length} / 2000
                  </span>
                </div>
              </div>

              {/* ─ Attachment ─────────────────────────────────────────── */}
              <div>
                <p className="text-xs font-bold text-[#71717A] uppercase tracking-wider mb-2">
                  Attachment{" "}
                  <span className="text-[#A1A1AA] font-normal text-[11px] lowercase">(optional)</span>
                </p>

                {attachment ? (
                  <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-[rgba(255,255,255,0.10)] bg-[#0D0909]">
                    <Paperclip size={14} className="text-[#FF2D2D] shrink-0" />
                    <span className="text-xs text-white font-medium flex-1 truncate font-mono">{attachment.name}</span>
                    <span className="text-[11px] text-[#71717A] shrink-0 font-mono">
                      {(attachment.size / 1024).toFixed(0)} KB
                    </span>
                    <button
                      type="button"
                      onClick={() => { setAttachment(null); setFileError(null); }}
                      aria-label="Remove attachment"
                      className="h-6 w-6 rounded-lg flex items-center justify-center text-[#71717A] hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-dashed border-[rgba(255,255,255,0.12)] hover:border-[#FF2D2D]/50 bg-[#0D0909] hover:bg-[#250B0B]/20 text-xs text-[#A1A1AA] hover:text-white transition-all group cursor-pointer"
                  >
                    <Paperclip size={14} className="shrink-0 text-[#FF2D2D] group-hover:scale-110 transition-transform" />
                    <span>Click to attach a file</span>
                    <span className="ml-auto text-[11px] text-[#71717A] font-mono">PNG, JPG, PDF, TXT · max 10 MB</span>
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ACCEPTED_EXTS}
                  className="sr-only"
                  aria-label="Attach file"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                  onClick={(e) => { (e.target as HTMLInputElement).value = ""; }}
                />

                {fileError && (
                  <p className="mt-2 text-xs text-rose-400 flex items-center gap-1.5 font-bold">
                    <AlertCircle size={12} /> {fileError}
                  </p>
                )}
              </div>
            </div>

            {/* ── Footer ──────────────────────────────────────────────── */}
            <div className="flex items-center justify-end gap-3 px-7 py-4 border-t border-[rgba(255,255,255,0.08)] bg-[#0D0909]">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="px-5 py-2.5 rounded-lg text-xs font-bold text-white border border-[rgba(255,255,255,0.10)] bg-[#0D0909] hover:bg-[#151010] transition-all disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!canSubmit}
                aria-disabled={!canSubmit}
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-bold text-white bg-[#FF2D2D] hover:bg-[#FF3B3B] disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-[0_0_20px_rgba(255,45,45,0.35)] hover:shadow-[0_0_30px_rgba(255,45,45,0.55)] cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Submitting Feedback...
                  </>
                ) : (
                  "Send Feedback"
                )}
              </button>
            </div>
          </div>

          <style>{`
            @keyframes vsi-fm-scale {
              from { opacity: 0; transform: scale(0.92) translateY(10px); }
              to   { opacity: 1; transform: scale(1) translateY(0); }
            }
            @keyframes toastIn {
              from { opacity: 0; transform: translateY(12px); }
              to   { opacity: 1; transform: translateY(0); }
            }
          `}</style>
        </div>
      )}
    </>
  );
}
