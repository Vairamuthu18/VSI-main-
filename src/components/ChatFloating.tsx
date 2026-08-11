"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { usePathname } from "next/navigation";

type Role = "user" | "assistant";
interface Msg {
  id?: string;
  role: Role;
  content: string;
  timestamp?: string;
  attachedFile?: string;
  isError?: boolean;
}

type Scope =
  | { kind: "keyword"; clientId: string; keywordId: string }
  | { kind: "client"; clientId: string }
  | { kind: "global" };

function scopeFromPath(pathname: string): { scope: Scope; label: string } {
  const kwMatch = pathname.match(/^\/dashboard\/clients\/([^/]+)\/keywords\/([^/]+)/);
  if (kwMatch) return { scope: { kind: "keyword", clientId: kwMatch[1], keywordId: kwMatch[2] }, label: "this keyword" };
  const clientMatch = pathname.match(/^\/dashboard\/clients\/([^/]+)/);
  if (clientMatch) return { scope: { kind: "client", clientId: clientMatch[1] }, label: "this client" };
  return { scope: { kind: "global" }, label: "all clients" };
}

const SESSION_KEY = "vsi.chat.session";

function loadSession(): Msg[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {}
  return [];
}

function saveSession(msgs: Msg[]) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(msgs));
  } catch {}
}

function renderMarkdown(text: string): string {
  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  
  // Format tables
  let formatted = escaped.replace(
    /\|(.+)\|[\r\n]+\|[-:| ]+\|[\r\n]+((?:\|.+\|[\r\n]*)+)/g,
    (match) => {
      const rows = match.trim().split("\n");
      const headers = rows[0].split("|").filter((c) => c.trim() !== "").map((c) => `<th class="px-3 py-1.5 bg-muted font-bold text-left border border-border">${c.trim()}</th>`).join("");
      const bodyRows = rows.slice(2).map((r) => {
        const cols = r.split("|").filter((c) => c.trim() !== "").map((c) => `<td class="px-3 py-1.5 border border-border">${c.trim()}</td>`).join("");
        return `<tr class="hover:bg-muted/40">${cols}</tr>`;
      }).join("");
      return `<div class="overflow-x-auto my-2"><table class="w-full text-xs border-collapse border border-border rounded-lg">${headers ? `<thead><tr>${headers}</tr></thead>` : ""}<tbody>${bodyRows}</tbody></table></div>`;
    }
  );

  return formatted
    .replace(/```([\s\S]*?)```/g, (_, code) => `<pre class="bg-slate-900 text-slate-100 rounded-xl p-3 my-2 text-xs font-mono whitespace-pre-wrap border border-slate-800 shadow-inner">${code}</pre>`)
    .replace(/`([^`]+)`/g, '<code class="bg-muted px-1.5 py-0.5 rounded text-[12px] font-mono border border-border/50">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|\s)\*([^*]+)\*(?=\s|$)/g, "$1<em>$2</em>")
    .replace(/^### (.+)$/gm, '<h3 class="text-sm font-bold mt-2.5 mb-1 text-foreground">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-sm font-bold mt-3 mb-1 text-foreground">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-base font-bold mt-3.5 mb-1 text-foreground">$1</h1>')
    .replace(/^[-•] (.+)$/gm, '<div class="flex gap-2 my-1"><span class="text-[#FF6B00] font-bold">•</span><span>$1</span></div>')
    .replace(/\n{2,}/g, '<div class="h-2"></div>')
    .replace(/\n/g, "<br/>");
}

function ChatThumbs({ scopeKind, messageIndex }: { scopeKind: string; messageIndex: number }) {
  const [voted, setVoted] = useState<"up" | "down" | null>(null);
  async function vote(v: "up" | "down") {
    if (voted) return;
    setVoted(v);
    try {
      await fetch("/api/chat/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vote: v, scope_kind: scopeKind, message_index: messageIndex }),
      });
    } catch {}
  }
  return (
    <div className="mt-1 flex items-center gap-1.5 pl-1 text-[11px] text-muted-foreground">
      <button
        onClick={() => vote("up")}
        disabled={!!voted}
        title="Helpful"
        className={`h-5 w-5 rounded inline-flex items-center justify-center transition-colors ${
          voted === "up" ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold" : "hover:bg-muted hover:text-foreground disabled:opacity-40"
        }`}
      >
        👍
      </button>
      <button
        onClick={() => vote("down")}
        disabled={!!voted}
        title="Not useful"
        className={`h-5 w-5 rounded inline-flex items-center justify-center transition-colors ${
          voted === "down" ? "bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold" : "hover:bg-muted hover:text-foreground disabled:opacity-40"
        }`}
      >
        👎
      </button>
      {voted && <span className="text-[10px] text-muted-foreground">Feedback saved</span>}
    </div>
  );
}

const FEATURE_CHIPS = [
  { label: "Search Dashboard", prompt: "Search dashboard data and metrics for key insights" },
  { label: "Analyze Reports", prompt: "Analyze our latest performance reports and summaries" },
  { label: "Keyword Insights", prompt: "What are our top performing and highest potential keywords?" },
  { label: "Citation Analysis", prompt: "Analyze our AI citation visibility and recommendation share" },
  { label: "AI Suggestions", prompt: "What action items do you suggest for boosting citations?" },
  { label: "Export Recommendations", prompt: "Summarize top recommendations in export format" },
];

export default function ChatFloating() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Msg[]>(() => (typeof window === "undefined" ? [] : loadSession()));
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamBuffer, setStreamBuffer] = useState("");
  const [hasUnread, setHasUnread] = useState(false);
  const [attachedFile, setAttachedFile] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [conversationId] = useState(() => `conv_${Date.now()}`);

  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { scope, label } = useMemo(() => scopeFromPath(pathname), [pathname]);

  useEffect(() => {
    saveSession(messages);
  }, [messages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamBuffer, open, streaming]);

  const handleOpen = () => {
    setOpen(true);
    setIsMinimized(false);
    setHasUnread(false);
  };

  function clearChat() {
    setMessages([]);
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {}
  }

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setAttachedFile(file.name);
  };

  async function fetchStreamWithRetry(payloadMessages: Msg[], isRetry = false): Promise<boolean> {
    const ac = new AbortController();
    abortRef.current = ac;

    const requestBody = {
      message: payloadMessages[payloadMessages.length - 1]?.content,
      conversationId,
      scope,
      messages: payloadMessages,
      workspaceId: "workspace_default",
      userId: "user_default",
    };

    try {
      // Try /api/assistant/chat first, fallback to /api/chat
      let res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ac.signal,
        body: JSON.stringify(requestBody),
      });

      if (!res.ok) {
        res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: ac.signal,
          body: JSON.stringify(requestBody),
        });
      }

      if (!res.ok || !res.body) {
        if (!isRetry) {
          console.warn("[chat] Request failed, auto-retrying once...");
          await new Promise((r) => setTimeout(r, 1000));
          return fetchStreamWithRetry(payloadMessages, true);
        }
        return false;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assembled = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const t = line.trim();
          if (!t.startsWith("data:")) continue;
          const payload = t.slice(5).trim();
          if (payload === "[DONE]") continue;

          try {
            const parsed = JSON.parse(payload);
            if (parsed.delta) {
              assembled += parsed.delta;
              setStreamBuffer(assembled);
            } else if (parsed.error) {
              if (!isRetry) {
                return fetchStreamWithRetry(payloadMessages, true);
              }
              return false;
            }
          } catch {}
        }
      }

      if (assembled.trim()) {
        setMessages((m) => [
          ...m,
          {
            id: `msg_${Date.now()}`,
            role: "assistant",
            content: assembled,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
        setStreamBuffer("");
        return true;
      }

      if (!isRetry) {
        return fetchStreamWithRetry(payloadMessages, true);
      }
      return false;
    } catch {
      if (!ac.signal.aborted && !isRetry) {
        await new Promise((r) => setTimeout(r, 1000));
        return fetchStreamWithRetry(payloadMessages, true);
      }
      return false;
    }
  }

  async function send(textOverride?: string) {
    const textToSend = textOverride || input;
    const text = textToSend.trim();
    if ((!text && !attachedFile) || streaming) return;

    const fullContent = attachedFile ? `[Attached File: ${attachedFile}]\n${text}` : text;
    const next: Msg[] = [
      ...messages,
      {
        id: `msg_${Date.now()}`,
        role: "user",
        content: fullContent,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        attachedFile: attachedFile || undefined,
      },
    ];

    setMessages(next);
    setInput("");
    setAttachedFile(null);
    setStreaming(true);
    setStreamBuffer("");

    const success = await fetchStreamWithRetry(next);

    if (!success) {
      setMessages((m) => [
        ...m,
        {
          id: `msg_err_${Date.now()}`,
          role: "assistant",
          content: "Unable to connect to the AI service. Please try again in a moment.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          isError: true,
        },
      ]);
      setStreamBuffer("");
    }

    setStreaming(false);
    abortRef.current = null;
  }

  function stop() {
    abortRef.current?.abort();
    setStreaming(false);
    if (streamBuffer) {
      setMessages((m) => [...m, { role: "assistant", content: streamBuffer + " …(stopped)" }]);
      setStreamBuffer("");
    }
  }

  function retryLast() {
    if (streaming) return;
    // Remove last error message if present
    setMessages((m) => (m[m.length - 1]?.isError ? m.slice(0, -1) : m));
    const lastUserMsg = [...messages].reverse().find((msg) => msg.role === "user");
    if (lastUserMsg) {
      send(lastUserMsg.content);
    }
  }

  function exportChat() {
    if (messages.length === 0) return;
    const exportText = messages.map((m) => `[${m.role.toUpperCase()} ${m.timestamp || ""}]: ${m.content}`).join("\n\n");
    const blob = new Blob([exportText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vsi-ai-assistant-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (pathname.startsWith("/login") || pathname === "/qa" || pathname.startsWith("/r/")) return null;

  return (
    <>
      {/* Compact Circular AI Assistant Launcher Button */}
      {!open && (
        <div className="fixed bottom-6 right-6 z-50 group">
          {/* Tooltip on Hover */}
          <div className="absolute right-0 -top-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none px-3 py-1.5 bg-[#100C0C] text-white text-xs font-bold rounded-lg shadow-xl whitespace-nowrap border border-[rgba(255,255,255,0.12)]">
            AI Assistant
            <div className="absolute -bottom-1 right-5 w-2 h-2 bg-[#100C0C] rotate-45 border-r border-b border-[rgba(255,255,255,0.12)]" />
          </div>

          <button
            onClick={handleOpen}
            aria-label="AI Assistant"
            className="relative flex items-center justify-center w-[56px] h-[56px] rounded-full text-white bg-[#FF2D2D] hover:bg-[#FF3B3B] shadow-[0_0_25px_rgba(255,45,45,0.4)] hover:shadow-[0_0_35px_rgba(255,45,45,0.6)] hover:scale-[1.08] transition-all duration-200 cursor-pointer border border-[#FF2D2D]/30 focus:outline-none focus:ring-4 focus:ring-[#FF2D2D]/30"
          >
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-white drop-shadow-sm"
            >
              <rect x="3" y="11" width="18" height="10" rx="2" />
              <circle cx="12" cy="5" r="2" />
              <path d="M12 7v4" />
              <line x1="8" y1="15" x2="8" y2="15.01" strokeWidth="3" />
              <line x1="16" y1="15" x2="16" y2="15.01" strokeWidth="3" />
              <path d="M9 18h6" />
            </svg>

            {hasUnread && (
              <span className="absolute top-0 right-0 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF2D2D] opacity-75" />
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#FF2D2D] border-2 border-[#080707]" />
              </span>
            )}
          </button>
        </div>
      )}

      {/* Floating Chat Panel */}
      {open && (
        <div
          className={`fixed bottom-6 right-6 z-50 w-[420px] max-w-[calc(100vw-32px)] transition-all duration-300 ${
            isMinimized ? "h-[64px]" : "h-[620px] max-h-[calc(100vh-48px)]"
          } flex flex-col rounded-2xl shadow-[0_8px_35px_rgba(0,0,0,0.9)] overflow-hidden border border-[rgba(255,255,255,0.12)] bg-[#080707] animate-in fade-in slide-in-from-bottom-5`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#FF2D2D]/30 text-white bg-[#FF2D2D] shadow-md select-none">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-full bg-black/20 flex items-center justify-center text-white shrink-0 shadow-inner">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="10" rx="2" />
                  <circle cx="12" cy="5" r="2" />
                  <path d="M12 7v4" />
                  <line x1="8" y1="15" x2="8" y2="15.01" strokeWidth="3" />
                  <line x1="16" y1="16" x2="16" y2="15.01" strokeWidth="3" />
                  <path d="M9 18h6" />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-extrabold leading-tight tracking-wide text-white">VSI AI Assistant</h3>
                  <span className="inline-flex items-center text-[10px] font-bold bg-black/30 text-white px-2 py-0.5 rounded-full border border-white/20">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E] animate-pulse mr-1" />
                    Online
                  </span>
                </div>
                <p className="text-[11px] text-white/90 truncate font-medium">Scope: {label}</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && !isMinimized && (
                <>
                  <button
                    onClick={exportChat}
                    className="text-xs px-2 py-1 rounded hover:bg-black/20 transition-colors text-white font-bold cursor-pointer"
                    title="Export conversation history"
                  >
                    Export
                  </button>
                  <button
                    onClick={clearChat}
                    className="text-xs px-2 py-1 rounded hover:bg-black/20 transition-colors text-white font-bold cursor-pointer"
                    title="Clear conversation"
                  >
                    Clear
                  </button>
                </>
              )}
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                aria-label={isMinimized ? "Expand" : "Minimize"}
                className="h-7 w-7 rounded hover:bg-black/20 transition-colors flex items-center justify-center text-white font-bold cursor-pointer"
                title={isMinimized ? "Expand" : "Minimize"}
              >
                {isMinimized ? "▢" : "―"}
              </button>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="h-7 w-7 rounded hover:bg-black/20 transition-colors flex items-center justify-center text-white text-base font-bold cursor-pointer"
                title="Close"
              >
                ✕
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Messages Body */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[#080707] text-white">
                {messages.length === 0 && !streaming && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-[#250B0B] border border-[#FF2D2D]/30 text-xs text-white shadow-md">
                      <p className="font-extrabold text-[#FF2D2D] mb-1 flex items-center gap-1.5">
                        <span>🤖</span> Ready to Assist
                      </p>
                      <p className="text-[#A1A1AA] leading-relaxed">
                        I analyze live SERP data, AI mode citations, keyword opportunities, and dashboard metrics for{" "}
                        <strong className="text-white">{label}</strong>.
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-extrabold text-[#71717A] uppercase tracking-wider mb-2.5 px-1">
                        Suggested AI Queries
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {FEATURE_CHIPS.map((chip) => (
                          <button
                            key={chip.label}
                            onClick={() => send(chip.prompt)}
                            className="text-left text-xs font-medium text-[#A1A1AA] hover:text-white transition-all rounded-xl p-3 border border-[rgba(255,255,255,0.08)] hover:border-[#FF2D2D]/50 bg-[#100C0C] hover:bg-[#250B0B]/40 shadow-sm group flex flex-col justify-between cursor-pointer"
                          >
                            <span className="font-bold text-white group-hover:text-[#FF2D2D] transition-colors">{chip.label}</span>
                            <span className="text-[10px] text-[#71717A] line-clamp-1 mt-1 font-mono">{chip.prompt}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Conversation Messages */}
                {messages.map((m, i) => (
                  <div key={m.id || i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} group/msg`}>
                    <div className="max-w-[88%] space-y-1">
                      {m.attachedFile && (
                        <div className="text-[10px] text-[#A1A1AA] bg-[#0D0909] px-2 py-0.5 rounded border border-[rgba(255,255,255,0.10)] inline-flex items-center gap-1 mb-1 font-mono">
                          📎 {m.attachedFile}
                        </div>
                      )}
                      <div
                        className={`rounded-2xl px-4 py-2.5 text-xs sm:text-sm ${
                          m.role === "user"
                            ? "bg-[#FF2D2D] text-white rounded-br-xs shadow-[0_0_15px_rgba(255,45,45,0.3)] font-medium"
                            : m.isError
                            ? "bg-rose-500/10 text-rose-400 rounded-bl-xs border border-rose-500/30"
                            : "bg-[#100C0C] text-white rounded-bl-xs border border-[rgba(255,255,255,0.10)] shadow-sm"
                        }`}
                      >
                        <div dangerouslySetInnerHTML={{ __html: renderMarkdown(m.content) }} />

                        {/* Retry Button for error state */}
                        {m.isError && (
                          <button
                            onClick={retryLast}
                            className="mt-2.5 px-3 py-1 bg-rose-500 text-white hover:bg-rose-600 text-xs font-bold rounded-lg transition-colors inline-flex items-center gap-1 shadow-sm cursor-pointer"
                          >
                            🔄 Retry Connection
                          </button>
                        )}
                      </div>

                      <div className="flex items-center justify-between px-1">
                        {m.timestamp && <span className="text-[10px] text-[#71717A] font-mono">{m.timestamp}</span>}
                        {m.role === "assistant" && !m.isError && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => copyToClipboard(m.content, i)}
                              className="text-[11px] text-[#71717A] hover:text-white transition-colors cursor-pointer font-medium"
                              title="Copy response"
                            >
                              {copiedIndex === i ? "✓ Copied" : "📋 Copy"}
                            </button>
                            {i === messages.length - 1 && (
                              <button
                                onClick={retryLast}
                                className="text-[11px] text-[#71717A] hover:text-white transition-colors cursor-pointer font-medium"
                                title="Regenerate response"
                              >
                                🔄 Regenerate
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                      {m.role === "assistant" && !m.isError && i > 0 && <ChatThumbs scopeKind={scope.kind} messageIndex={i} />}
                    </div>
                  </div>
                ))}

                {/* Typing Indicator & Streaming Buffer */}
                {streaming && (
                  <div className="flex justify-start">
                    <div className="max-w-[88%] rounded-2xl rounded-bl-xs px-4 py-2.5 text-xs sm:text-sm text-white bg-[#100C0C] border border-[rgba(255,255,255,0.10)] shadow-sm">
                      {streamBuffer ? (
                        <div dangerouslySetInnerHTML={{ __html: renderMarkdown(streamBuffer) }} />
                      ) : (
                        <div className="flex items-center gap-2 text-xs text-[#A1A1AA] py-0.5">
                          <span className="flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF2D2D] opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF2D2D]" />
                          </span>
                          <span className="italic font-bold text-white">VSI AI Assistant is typing...</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Attached File Preview */}
              {attachedFile && (
                <div className="px-4 py-2 bg-[#0D0909] border-t border-[rgba(255,255,255,0.08)] flex items-center justify-between text-xs">
                  <span className="text-[#A1A1AA] truncate max-w-[300px] font-mono">
                    📎 Attached: <strong className="text-white">{attachedFile}</strong>
                  </span>
                  <button onClick={() => setAttachedFile(null)} className="text-[#71717A] hover:text-white font-bold ml-2 cursor-pointer">
                    ✕
                  </button>
                </div>
              )}

              {/* Input Footer */}
              <div className="border-t border-[rgba(255,255,255,0.08)] px-3 py-3 bg-[#0D0909]">
                <div className="flex items-end gap-2">
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    type="button"
                    title="Attach file"
                    className="h-10 w-10 rounded-lg border border-[rgba(255,255,255,0.12)] bg-[#0E0A0A] hover:bg-[#151010] text-[#A1A1AA] hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                  >
                    📎
                  </button>

                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        send();
                      }
                    }}
                    placeholder={streaming ? "Streaming response…" : "Ask VSI Assistant..."}
                    disabled={streaming}
                    rows={1}
                    className="flex-1 resize-none rounded-lg border border-[rgba(255,255,255,0.12)] bg-[#0E0A0A] px-3.5 py-2.5 text-xs text-white placeholder:text-[#71717A] focus:outline-none focus:border-[#FF2D2D] focus:ring-2 focus:ring-[#FF2D2D]/20 disabled:opacity-50 max-h-28 font-medium transition-all"
                  />

                  {streaming ? (
                    <button
                      onClick={stop}
                      className="h-10 px-3.5 rounded-lg bg-[#250B0B] text-white text-xs font-bold hover:bg-[#7F1D1D] border border-[#FF2D2D]/40 transition-colors shrink-0 cursor-pointer"
                    >
                      Stop
                    </button>
                  ) : (
                    <button
                      onClick={() => send()}
                      disabled={!input.trim() && !attachedFile}
                      className="h-10 px-5 rounded-lg bg-[#FF2D2D] hover:bg-[#FF3B3B] text-white text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-[0_0_15px_rgba(255,45,45,0.35)] shrink-0 flex items-center gap-1 cursor-pointer"
                    >
                      Send
                    </button>
                  )}
                </div>
                <p className="text-[10px] text-[#71717A] mt-2 px-1 font-mono">
                  Powered by VSI Search Engine · Context: {label}
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
