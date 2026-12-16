import { useState } from "react";
import { cn } from "@/lib/cn";

export interface SearchDashboardProps {
  className?: string;
}

type ResultItem = { id: number; title: string; desc: string; category: string; date: string; author: string };

const allResults: ResultItem[] = [
  { id: 1, title: "Getting Started Guide", desc: "Complete walkthrough for setting up your first project with the framework.", category: "Docs", date: "Dec 14, 2026", author: "Team" },
  { id: 2, title: "Authentication Setup", desc: "How to configure JWT authentication, guards, and role-based access.", category: "Docs", date: "Dec 13, 2026", author: "Team" },
  { id: 3, title: "User Management API", desc: "CRUD endpoints for managing users, roles, and permissions.", category: "API", date: "Dec 12, 2026", author: "Admin" },
  { id: 4, title: "Database Migrations", desc: "Create and run database migrations with the built-in migration system.", category: "Docs", date: "Dec 11, 2026", author: "Team" },
  { id: 5, title: "React Component Library", desc: "Pre-built UI components for forms, tables, charts, and layouts.", category: "UI", date: "Dec 10, 2026", author: "Team" },
  { id: 6, title: "Deployment Guide", desc: "Deploy your application to production using Docker or serverless.", category: "Docs", date: "Dec 9, 2026", author: "DevOps" },
  { id: 7, title: "REST API Reference", desc: "Complete reference of all auto-generated REST API endpoints.", category: "API", date: "Dec 8, 2026", author: "Admin" },
  { id: 8, title: "Admin Dashboard Template", desc: "Pre-built admin panel with analytics, user tables, and charts.", category: "UI", date: "Dec 7, 2026", author: "Team" },
];

const categories = ["All", "Docs", "API", "UI"];

export function SearchDashboard({ className }: SearchDashboardProps) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const [sort, setSort] = useState<"relevance" | "date">("relevance");
  const [view, setView] = useState<"list" | "grid">("list");

  const filtered = allResults.filter((r) => {
    const matchCat = cat === "All" || r.category === cat;
    const matchQ = !query || r.title.toLowerCase().includes(query.toLowerCase()) || r.desc.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQ;
  }).sort((a, b) => sort === "date" ? b.id - a.id : 0);

  return (
    <div className={cn("min-h-screen bg-slate-50", className)}>
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-6 py-8">
          <h1 className="text-2xl font-bold text-slate-900">Search</h1>
          <div className="relative mt-4">
            <svg className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search documentation, APIs, components..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-100"
            />
            {query && (
              <button onClick={() => setQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-6">
        {/* Filters bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            {categories.map((c) => (
              <button key={c} onClick={() => setCat(c)} className={cn("rounded-lg px-3 py-1.5 text-xs font-medium transition", cat === c ? "bg-slate-900 text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50")}>{c}</button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <select value={sort} onChange={(e) => setSort(e.target.value as "relevance" | "date")} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600 outline-none">
              <option value="relevance">Relevance</option>
              <option value="date">Newest</option>
            </select>
            <div className="flex rounded-lg border border-slate-200 bg-white">
              <button onClick={() => setView("list")} className={cn("px-2.5 py-1.5 transition", view === "list" ? "bg-slate-100 text-slate-900" : "text-slate-400")}>
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
              <button onClick={() => setView("grid")} className={cn("px-2.5 py-1.5 transition", view === "grid" ? "bg-slate-100 text-slate-900" : "text-slate-400")}>
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-400">{filtered.length} result{filtered.length !== 1 ? "s" : ""} found</p>

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="mt-16 text-center">
            <svg className="mx-auto h-12 w-12 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <p className="mt-3 text-sm font-medium text-slate-900">No results found</p>
            <p className="mt-1 text-xs text-slate-500">Try adjusting your search or filter.</p>
          </div>
        ) : view === "list" ? (
          <div className="mt-4 space-y-3">
            {filtered.map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-200 bg-white p-4 transition hover:shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 truncate">{r.title}</h3>
                      <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">{r.category}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-1">{r.desc}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="text-[10px] text-slate-400">{r.date}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-200 bg-white p-4 transition hover:shadow-sm">
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">{r.category}</span>
                <h3 className="mt-2 text-sm font-semibold text-slate-900">{r.title}</h3>
                <p className="mt-1 text-xs text-slate-500 line-clamp-2">{r.desc}</p>
                <div className="mt-3 flex items-center justify-between text-[10px] text-slate-400">
                  <span>{r.author}</span>
                  <span>{r.date}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
