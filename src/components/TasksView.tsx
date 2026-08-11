"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Clock, CheckCircle, Circle, AlertCircle, Plus, ListChecks, X, Tag, User, AlertTriangle 
} from "lucide-react";

export interface TaskItem {
  id: string;
  client_id: string;
  client_name: string;
  title: string;
  status: "todo" | "in_progress" | "done";
  priority: number;
  group: string;
  owner: string;
  keyword: string | null;
  stale: boolean;
}

const INITIAL_TASKS: TaskItem[] = [
  { id: "t1", client_id: "1", client_name: "VG Digital", title: "Optimize meta descriptions for top 10 pages", status: "in_progress", priority: 1, group: "Content", owner: "Writer", keyword: "vg digital seo services", stale: false },
  { id: "t2", client_id: "1", client_name: "VG Digital", title: "Fix Core Web Vitals — LCP > 2.5s on homepage", status: "todo", priority: 2, group: "Technical", owner: "Developer", keyword: null, stale: false },
  { id: "t3", client_id: "1", client_name: "VG Digital", title: "Build 5 authoritative backlinks (DA 40+)", status: "todo", priority: 3, group: "Off-page", owner: "Outreach", keyword: "digital marketing agency uae", stale: true },
  { id: "t4", client_id: "2", client_name: "Athariw", title: "Create GEO-optimized FAQ page for AI results", status: "todo", priority: 1, group: "Content", owner: "Writer", keyword: "athariw ecommerce ksa", stale: false },
  { id: "t5", client_id: "2", client_name: "Athariw", title: "Schema markup implementation on product pages", status: "in_progress", priority: 2, group: "Technical", owner: "Developer", keyword: null, stale: false },
  { id: "t6", client_id: "3", client_name: "ValGrow Labs", title: "Publish 3 thought-leadership articles", status: "done", priority: 1, group: "Content", owner: "Writer", keyword: "valgrow saas tools", stale: false },
  { id: "t7", client_id: "3", client_name: "ValGrow Labs", title: "Set up ChatGPT entity citation tracking", status: "in_progress", priority: 2, group: "Technical", owner: "SEO", keyword: "ai visibility tools", stale: false },
  { id: "t8", client_id: "4", client_name: "Tap Payments", title: "Competitor gap analysis for fintech keywords", status: "todo", priority: 1, group: "Content", owner: "SEO", keyword: "tap payments saudi arabia", stale: false },
  { id: "t9", client_id: "7", client_name: "MENA Cyber Wire", title: "Refresh AI mention strategy for cybersecurity", status: "todo", priority: 1, group: "Content", owner: "Writer", keyword: "mena cybersecurity news", stale: true },
  { id: "t10", client_id: "9", client_name: "Chris McElroy", title: "Personal brand entity optimization", status: "done", priority: 1, group: "Content", owner: "SEO", keyword: "chris mcelroy seo expert", stale: false },
];

const STATUS_CONFIG: Record<string, { label: string; icon: typeof Circle; color: string; bg: string; border: string }> = {
  todo: { label: "To Do", icon: Circle, color: "text-muted-foreground", bg: "bg-gray-400/10", border: "border-gray-400/20" },
  in_progress: { label: "In Progress", icon: Clock, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" },
  done: { label: "Done", icon: CheckCircle, color: "text-[#22C55E]", bg: "bg-[#22C55E]/10", border: "border-[#22C55E]/20" },
};

const PRIORITY_BAR: Record<number, string> = {
  1: "bg-amber-500",
  2: "bg-blue-500",
  3: "bg-slate-500",
};

const GROUP_COLOR: Record<string, string> = {
  Content: "bg-purple-500/10 text-purple-400 border border-purple-500/20",
  Technical: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
  "Off-page": "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
};

const OWNER_COLOR: Record<string, string> = {
  Writer: "bg-pink-500/10 text-pink-400 border border-pink-500/20",
  Developer: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
  SEO: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
  Outreach: "bg-teal-500/10 text-teal-400 border border-teal-500/20",
};

type FilterType = "open" | "todo" | "in_progress" | "done";

export default function TasksView() {
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [activeTab, setActiveTab] = useState<FilterType>("open");
  const [showModal, setShowModal] = useState(false);

  // New task form state
  const [newTitle, setNewTitle] = useState("");
  const [newClient, setNewClient] = useState("VG Digital");
  const [newGroup, setNewGroup] = useState("Content");
  const [newOwner, setNewOwner] = useState("SEO");

  const counts = {
    all: tasks.length,
    open: tasks.filter(t => t.status !== "done").length,
    todo: tasks.filter(t => t.status === "todo").length,
    in_progress: tasks.filter(t => t.status === "in_progress").length,
    done: tasks.filter(t => t.status === "done").length,
  };

  const filteredTasks = tasks.filter(t => {
    if (activeTab === "open") return t.status !== "done";
    return t.status === activeTab;
  });

  const openTasks = tasks.filter(t => t.status !== "done");
  const doneTasks = tasks.filter(t => t.status === "done");

  // Group displayed tasks by client
  const byClient = new Map<string, { name: string; rows: TaskItem[] }>();
  for (const t of filteredTasks) {
    const entry = byClient.get(t.client_id) ?? { name: t.client_name, rows: [] };
    entry.rows.push(t);
    byClient.set(t.client_id, entry);
  }

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newTaskItem: TaskItem = {
      id: `t-${Date.now()}`,
      client_id: "1",
      client_name: newClient,
      title: newTitle.trim(),
      status: "todo",
      priority: 1,
      group: newGroup,
      owner: newOwner,
      keyword: null,
      stale: false,
    };

    setTasks([newTaskItem, ...tasks]);
    setNewTitle("");
    setShowModal(false);
  };

  const toggleTaskStatus = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== id) return t;
      let nextStatus: TaskItem["status"] = "todo";
      if (t.status === "todo") nextStatus = "in_progress";
      else if (t.status === "in_progress") nextStatus = "done";
      else nextStatus = "todo";
      return { ...t, status: nextStatus };
    }));
  };

  return (
    <div className="min-h-[calc(100vh-60px)] bg-[#080707] p-3 sm:p-6 font-sans text-white">
      <div className="max-w-[1400px] mx-auto bg-[#100C0C] rounded-2xl p-6 lg:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.8)] border border-[rgba(255,255,255,0.10)] min-h-[calc(100vh-108px)]">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[rgba(255,255,255,0.10)]">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#250B0B] border border-[#FF2D2D]/40 flex items-center justify-center shadow-[0_0_15px_rgba(255,45,45,0.25)] shrink-0">
              <ListChecks className="w-5 h-5 text-[#FF2D2D]" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-white tracking-tight">Tasks & Execution Audits</h1>
              <p className="text-xs sm:text-sm text-[#A1A1AA] mt-0.5 font-medium">
                Execution tickets across your agency. Click any tab to filter or create new task tickets.
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-[#FF2D2D] hover:bg-[#FF3B3B] text-white text-xs font-bold h-[44px] px-6 rounded-lg shadow-[0_0_20px_rgba(255,45,45,0.35)] hover:shadow-[0_0_30px_rgba(255,45,45,0.55)] transition-all hover:-translate-y-0.5 shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>New Task</span>
          </button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            { id: "open", label: "Open Tasks", value: counts.open, Icon: ListChecks, color: "text-[#FF2D2D]", bg: "bg-[#250B0B]", border: "border-[#FF2D2D]/30" },
            { id: "todo", label: "To Do", value: counts.todo, Icon: Circle, color: "text-[#A1A1AA]", bg: "bg-[#151010]", border: "border-[rgba(255,255,255,0.08)]" },
            { id: "in_progress", label: "In Progress", value: counts.in_progress, Icon: Clock, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" },
            { id: "done", label: "Completed", value: counts.done, Icon: CheckCircle, color: "text-[#22C55E]", bg: "bg-[#22C55E]/10", border: "border-[#22C55E]/20" },
          ].map(({ id, label, value, Icon, color, bg, border }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as FilterType)}
              className={`bg-[#100C0C] border ${border} rounded-xl p-5 flex items-center gap-4 text-left transition-all duration-200 hover:scale-[1.01] hover:border-[rgba(255,45,45,0.35)] cursor-pointer shadow-md ${
                activeTab === id ? "ring-2 ring-[#FF2D2D]/50 border-[#FF2D2D] shadow-[0_0_20px_rgba(255,45,45,0.15)]" : ""
              }`}
            >
              <div className={`w-10 h-10 rounded-lg ${bg} border border-[rgba(255,255,255,0.10)] flex items-center justify-center shrink-0`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <div>
                <p className="text-[11px] text-[#71717A] font-bold uppercase tracking-wider">{label}</p>
                <p className="text-2xl font-extrabold text-white leading-none mt-1 font-mono">{value}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-2 bg-[#0D0909] border border-[rgba(255,255,255,0.10)] rounded-xl p-1.5 w-fit mb-6 overflow-x-auto">
          {[
            { id: "open", label: `Open (${counts.open})` },
            { id: "todo", label: `To Do (${counts.todo})` },
            { id: "in_progress", label: `In Progress (${counts.in_progress})` },
            { id: "done", label: `Done (${counts.done})` },
          ].map(({ id, label }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id as FilterType)}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  active 
                    ? "bg-[#FF2D2D] text-white shadow-[0_0_15px_rgba(255,45,45,0.3)]" 
                    : "text-[#A1A1AA] hover:text-white hover:bg-[#151010]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

          {/* Main Tasks List */}
          <div className="xl:col-span-2 space-y-6">
            {byClient.size === 0 ? (
              <div className="p-12 text-center bg-[#100C0C] border border-[rgba(255,255,255,0.08)] rounded-xl text-[#71717A]">
                <p className="text-sm font-medium">No tasks found for "{activeTab.replace("_", " ")}" filter.</p>
              </div>
            ) : (
              Array.from(byClient.entries()).map(([clientId, group]) => (
                <div key={clientId}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#250B0B] border border-[#FF2D2D]/30 flex items-center justify-center">
                        <span className="text-xs font-extrabold text-[#FF2D2D]">{group.name.charAt(0)}</span>
                      </div>
                      <h2 className="text-sm font-extrabold text-white">
                        {group.name}
                        <span className="ml-2 text-[#71717A] font-normal text-xs">· {group.rows.length} tasks</span>
                      </h2>
                    </div>
                    <Link
                      href={`/dashboard/clients/${clientId}`}
                      className="text-xs text-[#FF2D2D] hover:text-[#FF3B3B] hover:underline transition-colors font-semibold"
                    >
                      Open client →
                    </Link>
                  </div>

                  <div className="space-y-3">
                    {group.rows.map((task) => {
                      const sc = STATUS_CONFIG[task.status] ?? STATUS_CONFIG.todo;
                      const StatusIcon = sc.icon;
                      return (
                        <div
                          key={task.id}
                          onClick={() => toggleTaskStatus(task.id)}
                          className="bg-[#100C0C] border border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,45,45,0.35)] rounded-xl p-4 flex items-start gap-3.5 transition-all duration-200 group cursor-pointer shadow-md hover:shadow-[0_0_20px_rgba(255,45,45,0.15)]"
                          title="Click to cycle status (To Do -> In Progress -> Done)"
                        >
                          <div className={`w-1 self-stretch rounded-full shrink-0 ${task.priority === 1 ? "bg-[#FF2D2D] shadow-[0_0_8px_#FF2D2D]" : PRIORITY_BAR[task.priority] ?? "bg-slate-500"}`} />

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-3 mb-2">
                              <p className={`text-sm font-semibold leading-snug ${task.status === "done" ? "line-through text-[#71717A]" : "text-white"}`}>
                                {task.title}
                              </p>
                              <div className={`flex items-center gap-1.5 shrink-0 px-3 py-1 rounded-full border text-[11px] font-bold ${sc.bg} ${sc.color} ${sc.border}`}>
                                <StatusIcon className="w-3 h-3" />
                                {sc.label}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {task.stale && (
                                <span className="flex items-center gap-1 text-[11px] text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 rounded-full font-semibold">
                                  <AlertCircle className="w-3 h-3" />
                                  Context changed
                                </span>
                              )}
                              <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold ${GROUP_COLOR[task.group] ?? "bg-[#0D0909] text-[#A1A1AA] border border-[rgba(255,255,255,0.08)]"}`}>
                                {task.group}
                              </span>
                              <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold ${OWNER_COLOR[task.owner] ?? "bg-[#0D0909] text-[#A1A1AA] border border-[rgba(255,255,255,0.08)]"}`}>
                                {task.owner}
                              </span>
                              {task.keyword && (
                                <span className="text-[11px] text-[#A1A1AA] font-mono truncate max-w-[180px]">
                                  🔑 {task.keyword}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Right Sidebar Progress & Analytics */}
          <div className="space-y-5">
            <div className="bg-[#100C0C] border border-[rgba(255,255,255,0.10)] rounded-xl p-6 shadow-md">
              <h3 className="text-[11px] font-bold text-[#71717A] uppercase tracking-wider mb-4">Overall Execution Progress</h3>
              
              <div className="mb-5">
                <div className="flex justify-between text-xs font-bold mb-2">
                  <span className="text-[#A1A1AA]">Task Completion</span>
                  <span className="text-[#22C55E]">{Math.round((counts.done / counts.all) * 100)}%</span>
                </div>
                <div className="h-2 bg-[#0D0909] rounded-full overflow-hidden border border-[rgba(255,255,255,0.06)]">
                  <div className="h-full bg-[#22C55E] rounded-full transition-all duration-500 shadow-[0_0_8px_#22C55E]" style={{ width: `${Math.round((counts.done / counts.all) * 100)}%` }} />
                </div>
              </div>

              {[
                { label: "To Do", count: counts.todo, color: "bg-slate-400" },
                { label: "In Progress", count: counts.in_progress, color: "bg-blue-500" },
                { label: "Done", count: counts.done, color: "bg-[#22C55E]" },
              ].map(({ label, count, color }) => (
                <div key={label} className="flex items-center justify-between py-2.5 border-t border-[rgba(255,255,255,0.06)]">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${color}`} />
                    <span className="text-xs text-[#A1A1AA] font-medium">{label}</span>
                  </div>
                  <span className="text-xs font-extrabold text-white font-mono">{count}</span>
                </div>
              ))}
            </div>

            {/* By Owner */}
            <div className="bg-[#100C0C] border border-[rgba(255,255,255,0.10)] rounded-xl p-6 shadow-md">
              <h3 className="text-[11px] font-bold text-[#71717A] uppercase tracking-wider mb-4">Tasks By Role Owner</h3>
              {["Writer", "Developer", "SEO", "Outreach"].map(owner => {
                const n = openTasks.filter(t => t.owner === owner).length;
                return (
                  <div key={owner} className="flex items-center justify-between py-2.5 border-t border-[rgba(255,255,255,0.06)] first:border-0">
                    <span className="text-xs text-[#A1A1AA] font-medium">{owner}</span>
                    <div className="flex items-center gap-3">
                      <div className="w-20 h-1.5 bg-[#0D0909] rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-[#FF3B3B] to-[#FF2D2D] rounded-full" style={{ width: `${Math.min((n / Math.max(openTasks.length, 1)) * 100, 100)}%` }} />
                      </div>
                      <span className="text-xs font-bold text-white font-mono w-4 text-right">{n}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* New Task Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-[#100C0C] border border-[rgba(255,255,255,0.12)] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.08)] pb-3">
              <h2 className="text-base font-extrabold text-white">Create New Task Ticket</h2>
              <button onClick={() => setShowModal(false)} className="text-[#71717A] hover:text-white transition-colors cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-white mb-2 uppercase tracking-wider">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Optimize H2 headers for keyword..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full rounded-lg border border-[rgba(255,255,255,0.12)] bg-[#0E0A0A] px-4 py-3 text-xs text-white placeholder:text-[#71717A] focus:outline-none focus:border-[#FF2D2D] focus:ring-2 focus:ring-[#FF2D2D]/20 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-white mb-2 uppercase tracking-wider">Client</label>
                  <select
                    value={newClient}
                    onChange={(e) => setNewClient(e.target.value)}
                    className="w-full rounded-lg border border-[rgba(255,255,255,0.12)] bg-[#0E0A0A] px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF2D2D] transition-all font-medium"
                  >
                    <option value="VG Digital" className="bg-[#100C0C]">VG Digital</option>
                    <option value="Athariw" className="bg-[#100C0C]">Athariw</option>
                    <option value="ValGrow Labs" className="bg-[#100C0C]">ValGrow Labs</option>
                    <option value="Tap Payments" className="bg-[#100C0C]">Tap Payments</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-white mb-2 uppercase tracking-wider">Group</label>
                  <select
                    value={newGroup}
                    onChange={(e) => setNewGroup(e.target.value)}
                    className="w-full rounded-lg border border-[rgba(255,255,255,0.12)] bg-[#0E0A0A] px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF2D2D] transition-all font-medium"
                  >
                    <option value="Content" className="bg-[#100C0C]">Content</option>
                    <option value="Technical" className="bg-[#100C0C]">Technical</option>
                    <option value="Off-page" className="bg-[#100C0C]">Off-page</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-white mb-2 uppercase tracking-wider">Owner Role</label>
                <select
                  value={newOwner}
                  onChange={(e) => setNewOwner(e.target.value)}
                  className="w-full rounded-lg border border-[rgba(255,255,255,0.12)] bg-[#0E0A0A] px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF2D2D] transition-all font-medium"
                >
                  <option value="SEO" className="bg-[#100C0C]">SEO</option>
                  <option value="Writer" className="bg-[#100C0C]">Writer</option>
                  <option value="Developer" className="bg-[#100C0C]">Developer</option>
                  <option value="Outreach" className="bg-[#100C0C]">Outreach</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[rgba(255,255,255,0.08)]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-lg text-xs font-semibold text-[#A1A1AA] hover:bg-[#151010] hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#FF2D2D] hover:bg-[#FF3B3B] text-white text-xs font-bold shadow-[0_0_15px_rgba(255,45,45,0.35)] transition-all cursor-pointer"
                >
                  Create Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
