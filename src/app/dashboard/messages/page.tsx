"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Inbox, Send, File, Star, Archive, Trash2, Search as SearchIcon, 
  Filter, Plus, Paperclip, Mail, CheckCircle2, ArrowUpDown, Tag, AlertCircle, Clock
} from "lucide-react";
import { useMessages } from "@/contexts/MessagesContext";
import { MessageFolder, Message } from "@/lib/types/messages";
import ComposeModal from "@/components/messages/ComposeModal";

export default function MessagesPage() {
  const router = useRouter();
  const { 
    messages, 
    isLoading,
    activeFolder, 
    setActiveFolder, 
    unreadCount, 
    draftsCount,
    archivedCount,
    markAsRead, 
    toggleStar, 
    toastMessage,
    editingDraft,
    setEditingDraft 
  } = useMessages();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [filterUnread, setFilterUnread] = useState(false);
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest");

  const folders: { id: MessageFolder; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: "inbox", label: "Inbox", icon: Inbox, badge: unreadCount },
    { id: "unread", label: "Unread", icon: Mail },
    { id: "starred", label: "Starred", icon: Star },
    { id: "sent", label: "Sent", icon: Send },
    { id: "drafts", label: "Drafts", icon: File, badge: draftsCount },
    { id: "archived", label: "Archived", icon: Archive, badge: archivedCount },
    { id: "trash", label: "Trash", icon: Trash2 },
  ];

  const filteredMessages = useMemo(() => {
    let filtered = messages;
    
    // Folder filter
    if (activeFolder === "unread") {
      filtered = filtered.filter(m => m.status === "unread" && m.folder !== "trash");
    } else if (activeFolder === "starred") {
      filtered = filtered.filter(m => m.isStarred && m.folder !== "trash");
    } else {
      filtered = filtered.filter(m => m.folder === activeFolder);
    }

    // Toggle unread filter
    if (filterUnread) {
      filtered = filtered.filter(m => m.status === "unread");
    }

    // Priority filter
    if (filterPriority !== "all") {
      filtered = filtered.filter(m => m.priority === filterPriority);
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(m => 
        m.subject.toLowerCase().includes(q) ||
        m.sender.name.toLowerCase().includes(q) ||
        m.sender.email.toLowerCase().includes(q) ||
        m.recipient.name.toLowerCase().includes(q) ||
        m.recipient.email.toLowerCase().includes(q) ||
        m.preview.toLowerCase().includes(q)
      );
    }

    // Sorting (Newest or Oldest)
    return [...filtered].sort((a, b) => {
      const timeA = new Date(a.lastSaved || a.timestamp).getTime();
      const timeB = new Date(b.lastSaved || b.timestamp).getTime();
      return sortBy === "newest" ? timeB - timeA : timeA - timeB;
    });
  }, [messages, activeFolder, searchQuery, filterUnread, filterPriority, sortBy]);

  const handleMessageClick = (msg: Message) => {
    if (activeFolder === "drafts" || msg.folder === "drafts" || msg.status === "draft") {
      setEditingDraft(msg);
      setIsComposeOpen(true);
      return;
    }

    if (msg.status === "unread") {
      markAsRead(msg.id);
    }
    router.push(`/dashboard/messages/${msg.id}`);
  };

  const handleOpenNewCompose = () => {
    setEditingDraft(null);
    setIsComposeOpen(true);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.04 } }
  };
  
  const itemVariants = {
    hidden: { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="flex h-[calc(100vh-64px)] bg-background font-sans text-foreground overflow-hidden relative transition-colors">
      {/* Toast Notification Banner */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#22C55E] text-white font-bold text-xs shadow-xl flex items-center gap-3"
          >
            <CheckCircle2 size={18} />
            <span>{typeof toastMessage === "string" ? toastMessage : toastMessage.text}</span>
            {typeof toastMessage === "object" && toastMessage.actionText && (
              <button
                onClick={toastMessage.onAction}
                className="ml-2 px-2.5 py-0.5 rounded-md bg-white/20 hover:bg-white/30 text-white font-bold text-xs transition-colors underline cursor-pointer"
              >
                {toastMessage.actionText}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-border hidden md:flex flex-col bg-card transition-colors">
        <div className="p-4">
          <button 
            onClick={handleOpenNewCompose}
            className="w-full flex items-center justify-center gap-2 py-3 bg-[#FF2D2D] hover:bg-[#FF3B3B] text-white font-extrabold rounded-xl shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer text-xs uppercase tracking-wider"
          >
            <Plus size={18} />
            Compose Message
          </button>
        </div>
        
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {folders.map(folder => {
            const Icon = folder.icon;
            const isActive = activeFolder === folder.id;
            return (
              <button
                key={folder.id}
                onClick={() => setActiveFolder(folder.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  isActive 
                    ? "bg-burgundy text-[#FF2D2D] border border-[#FF2D2D]/30 shadow-xs" 
                    : "text-muted-foreground hover:bg-muted-bg hover:text-foreground"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} className={isActive ? "text-[#FF2D2D]" : "text-muted-foreground"} />
                  {folder.label}
                </div>
                {folder.badge !== undefined && folder.badge > 0 && (
                  <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full font-mono ${
                    isActive ? "bg-[#FF2D2D] text-white shadow-xs" : "bg-muted-bg border border-border text-muted-foreground"
                  }`}>
                    {folder.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Message List */}
      <main className="flex-1 flex flex-col min-w-0 bg-background transition-colors">
        {/* Header Toolbar */}
        <div className="h-16 border-b border-border flex items-center px-4 sm:px-6 justify-between shrink-0 bg-card/95 backdrop-blur-md gap-3">
          <div className="flex-1 max-w-md relative">
            <SearchIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input 
              type="text" 
              placeholder={`Search in ${activeFolder}...`} 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-muted-bg border border-border rounded-lg pl-9 pr-4 py-2 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-[#FF2D2D] focus:ring-2 focus:ring-[#FF2D2D]/20 transition-all font-medium"
            />
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Sort Toggle */}
            <button
              onClick={() => setSortBy(prev => prev === "newest" ? "oldest" : "newest")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted-bg border border-border text-xs font-bold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              title="Toggle Sort Order"
            >
              <ArrowUpDown size={14} />
              <span className="hidden sm:inline">{sortBy === "newest" ? "Newest" : "Oldest"}</span>
            </button>

            {/* Priority Filter */}
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="bg-muted-bg border border-border rounded-lg px-3 py-1.5 text-xs font-bold text-muted-foreground outline-none cursor-pointer focus:border-[#FF2D2D]"
            >
              <option value="all" className="bg-card text-foreground">All Priority</option>
              <option value="high" className="bg-card text-foreground">High Priority</option>
              <option value="normal" className="bg-card text-foreground">Normal</option>
              <option value="low" className="bg-card text-foreground">Low</option>
            </select>

            {/* Unread Filter Toggle */}
            <button 
              onClick={() => setFilterUnread(!filterUnread)}
              className={`p-2 rounded-lg border transition-all cursor-pointer ${
                filterUnread 
                  ? 'bg-burgundy border-[#FF2D2D]/40 text-[#FF2D2D]' 
                  : 'bg-muted-bg border-border text-muted-foreground hover:text-foreground'
              }`}
              title="Filter unread"
            >
              <Filter size={16} />
            </button>

            <button className="md:hidden p-2 rounded-lg bg-[#FF2D2D] text-white" onClick={handleOpenNewCompose}>
              <Plus size={16} />
            </button>
          </div>
        </div>

        {/* Message List Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-background">
          <div className="max-w-4xl mx-auto">
            {isLoading ? (
              // Loading Skeleton
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-20 rounded-xl bg-card border border-border animate-pulse p-4" />
                ))}
              </div>
            ) : (
              <AnimatePresence mode="wait">
                {filteredMessages.length === 0 ? (
                  // Custom Empty States for Drafts, Archived, and standard folders
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col items-center justify-center py-24 text-center text-muted-foreground"
                  >
                    {activeFolder === "drafts" ? (
                      <>
                        <div className="text-5xl mb-4 select-none">📝</div>
                        <h3 className="text-xl font-extrabold text-foreground mb-1">No Drafts</h3>
                        <p className="text-xs text-muted-foreground max-w-sm">
                          Your saved drafts will appear here.
                        </p>
                      </>
                    ) : activeFolder === "archived" ? (
                      <>
                        <div className="text-5xl mb-4 select-none">📦</div>
                        <h3 className="text-xl font-extrabold text-foreground mb-1">No Archived Messages</h3>
                        <p className="text-xs text-muted-foreground max-w-sm">
                          Archived conversations will appear here.
                        </p>
                      </>
                    ) : activeFolder === "sent" ? (
                      <>
                        <div className="text-5xl mb-4 select-none">📨</div>
                        <h3 className="text-xl font-extrabold text-foreground mb-1">No Sent Messages</h3>
                        <p className="text-xs text-muted-foreground max-w-sm">
                          Messages you compose and send will appear here.
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="text-5xl mb-4 select-none">📥</div>
                        <h3 className="text-xl font-extrabold text-foreground mb-1">No Messages Found</h3>
                        <p className="text-xs text-muted-foreground max-w-sm">
                          You're all caught up in {activeFolder}.
                        </p>
                      </>
                    )}
                  </motion.div>
                ) : (
                  <motion.div 
                    variants={containerVariants} 
                    initial="hidden" 
                    animate="show"
                    className="space-y-3"
                  >
                    {filteredMessages.map(msg => {
                      const isDraft = msg.folder === "drafts" || msg.status === "draft";
                      const displayUser = (activeFolder === "sent" || isDraft) ? msg.recipient : msg.sender;

                      const formattedTime = new Date(msg.lastSaved || msg.timestamp).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      });
                      const formattedDate = new Date(msg.lastSaved || msg.timestamp).toLocaleDateString([], { 
                        month: 'short', 
                        day: 'numeric' 
                      });

                      return (
                        <motion.div 
                          key={msg.id}
                          variants={itemVariants}
                          onClick={() => handleMessageClick(msg)}
                          className={`group relative flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:-translate-y-0.5 ${
                            msg.status === "unread" 
                              ? "bg-card border-[#FF2D2D]/40 shadow-xs" 
                              : "bg-card border-border hover:border-[#FF2D2D]/40 hover:bg-muted-bg/50 shadow-xs"
                          }`}
                        >
                          {/* Unread Bar Indicator */}
                          {msg.status === "unread" && (
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-10 bg-[#FF2D2D] rounded-r-full shadow-xs" />
                          )}

                          {/* Star / Avatar */}
                          <div className="flex items-center gap-3 shrink-0 sm:pl-2">
                            <button 
                              onClick={(e) => { e.stopPropagation(); toggleStar(msg.id); }}
                              className={`p-1 rounded-full transition-colors ${
                                msg.isStarred 
                                  ? 'text-amber-500 hover:text-amber-600' 
                                  : 'text-muted-foreground hover:text-amber-500'
                              }`}
                            >
                              <Star size={18} fill={msg.isStarred ? "currentColor" : "none"} />
                            </button>
                            <div className="w-10 h-10 rounded-full bg-muted-bg border border-border flex items-center justify-center shrink-0 overflow-hidden text-sm font-extrabold text-foreground">
                              {displayUser?.avatar ? (
                                <img src={displayUser.avatar} alt={displayUser.name} className="w-full h-full object-cover" />
                              ) : (
                                (displayUser?.name || displayUser?.email || "M").charAt(0).toUpperCase()
                              )}
                            </div>
                          </div>

                          {/* Message Metadata & Body Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1 gap-2">
                              <div className="flex items-center gap-2 truncate">
                                <h4 className={`text-sm truncate ${msg.status === "unread" ? 'font-extrabold text-foreground' : 'font-bold text-foreground/90'}`}>
                                  {isDraft 
                                    ? `Draft: ${displayUser?.name || displayUser?.email || 'Recipient'}` 
                                    : activeFolder === "sent" 
                                    ? `To: ${displayUser?.name || displayUser?.email}` 
                                    : displayUser?.name || displayUser?.email}
                                </h4>

                                {/* Priority Badge */}
                                {msg.priority === "high" && (
                                  <span className="px-2 py-0.5 rounded-full bg-burgundy border border-[#FF2D2D]/40 text-[#FF2D2D] text-[10px] font-extrabold uppercase tracking-wider">
                                    High
                                  </span>
                                )}
                                {isDraft && (
                                  <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-500 text-[10px] font-extrabold uppercase">
                                    Draft
                                  </span>
                                )}
                              </div>

                              <span className={`text-xs whitespace-nowrap ml-2 flex items-center gap-1 font-mono ${msg.status === "unread" ? 'font-bold text-[#FF2D2D]' : 'text-muted-foreground'}`}>
                                <Clock size={12} className="opacity-70" />
                                {formattedDate} {formattedTime}
                              </span>
                            </div>

                            <div className="flex items-baseline gap-2">
                              <span className={`text-xs sm:text-sm font-bold truncate ${msg.status === "unread" ? 'text-foreground' : 'text-foreground/90'}`}>
                                {msg.subject || "(No Subject)"}
                              </span>
                              <span className="hidden sm:inline text-xs text-muted-foreground truncate flex-1 font-medium">
                                — {msg.preview || "(No content)"}
                              </span>
                            </div>
                            <span className="sm:hidden text-xs text-muted-foreground truncate block mt-1 font-medium">
                              {msg.preview || "(No content)"}
                            </span>
                          </div>

                          {/* Attachment Icon */}
                          {msg.attachments && msg.attachments.length > 0 && (
                            <div className="absolute right-4 bottom-4 sm:static flex items-center justify-center p-2 rounded-lg bg-muted-bg border border-border text-[#FF2D2D]" title={`${msg.attachments.length} attachment(s)`}>
                              <Paperclip size={14} />
                            </div>
                          )}
                        </motion.div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </div>
      </main>

      <ComposeModal 
        isOpen={isComposeOpen} 
        onClose={() => {
          setIsComposeOpen(false);
          setEditingDraft(null);
        }} 
        draftData={editingDraft}
      />
    </div>
  );
}
