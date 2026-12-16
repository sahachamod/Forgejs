import { useState, type ReactNode } from "react";

// ---------------------------------------------------------------------------
// Tiny helpers used across previews
// ---------------------------------------------------------------------------
function cn(...cls: (string | false | undefined)[]) { return cls.filter(Boolean).join(" "); }

function MiniBtn({ children, v = "primary", sm }: { children: ReactNode; v?: string; sm?: boolean }) {
  const base = "rounded-md font-medium transition-colors text-center";
  const size = sm ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs";
  const variant =
    v === "primary" ? "bg-slate-900 text-white" :
    v === "outline" ? "border border-slate-300 text-slate-700" :
    v === "ghost" ? "text-slate-500 hover:bg-slate-100" :
    v === "danger" ? "bg-red-500 text-white" :
    "bg-slate-100 text-slate-700";
  return <span className={cn(base, size, variant)}>{children}</span>;
}

function MiniInput({ placeholder = "Type here…", w = "w-full" }: { placeholder?: string; w?: string }) {
  return <div className={cn("rounded-md border border-slate-300 bg-white px-2 py-1 text-[10px] text-slate-400", w)}>{placeholder}</div>;
}

function MiniBar({ pct = 60, color = "bg-slate-700" }: { pct?: number; color?: string }) {
  return (
    <div className="h-1.5 w-full rounded-full bg-slate-100">
      <div className={cn("h-full rounded-full", color)} style={{ width: `${pct}%` }} />
    </div>
  );
}

function Dot({ color = "bg-slate-400" }: { color?: string }) {
  return <div className={cn("h-2 w-2 rounded-full", color)} />;
}

// ---------------------------------------------------------------------------
// Preview registry – one tiny visual demo per component key
// ---------------------------------------------------------------------------
export const PREVIEWS: Record<string, () => ReactNode> = {
  /* ---- layout ---- */
  navbar: () => (
    <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-2 py-1">
      <div className="h-3 w-3 rounded bg-slate-900" />
      <div className="h-1.5 w-6 rounded bg-slate-300" />
      <div className="h-1.5 w-6 rounded bg-slate-200" />
      <div className="flex-1" />
      <div className="h-4 w-4 rounded-full bg-slate-200" />
    </div>
  ),
  sidebar: () => (
    <div className="flex gap-1">
      <div className="flex w-12 flex-col gap-1 rounded-md border border-slate-200 bg-slate-50 p-1">
        {["bg-slate-900", "bg-slate-200", "bg-slate-200"].map((c, i) => (
          <div key={i} className={cn("h-1.5 rounded", c)} />
        ))}
      </div>
      <div className="flex-1 rounded-md border border-dashed border-slate-200 p-2">
        <div className="h-1.5 w-8 rounded bg-slate-100" />
      </div>
    </div>
  ),
  footer: () => (
    <div className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1.5 text-center">
      <div className="mx-auto h-1 w-6 rounded bg-slate-300" />
      <div className="mx-auto mt-1 flex justify-center gap-2">
        {[1, 2, 3].map((i) => <div key={i} className="h-1 w-4 rounded bg-slate-200" />)}
      </div>
    </div>
  ),
  breadcrumb: () => (
    <div className="flex items-center gap-1 text-[10px]">
      <span className="text-slate-400">Home</span>
      <span className="text-slate-300">/</span>
      <span className="text-slate-400">Products</span>
      <span className="text-slate-300">/</span>
      <span className="font-medium text-slate-700">Detail</span>
    </div>
  ),
  stepper: () => (
    <div className="flex items-center gap-1">
      {[1, 2, 3].map((n) => (
        <div key={n} className="flex items-center gap-1">
          <div className={cn("flex h-4 w-4 items-center justify-center rounded-full text-[8px] font-bold", n <= 2 ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-500")}>{n}</div>
          {n < 3 && <div className={cn("h-0.5 w-4", n < 2 ? "bg-slate-900" : "bg-slate-200")} />}
        </div>
      ))}
    </div>
  ),
  pageheader: () => (
    <div>
      <div className="h-1 w-10 rounded bg-slate-200 text-[8px]" />
      <div className="mt-1 flex items-center justify-between">
        <div className="h-2 w-16 rounded bg-slate-800" />
        <MiniBtn sm>Action</MiniBtn>
      </div>
    </div>
  ),
  divider: () => (
    <div className="flex items-center gap-2">
      <div className="h-px flex-1 bg-slate-200" />
      <span className="text-[8px] text-slate-400">or</span>
      <div className="h-px flex-1 bg-slate-200" />
    </div>
  ),
  container: () => (
    <div className="rounded-md border border-dashed border-slate-300 p-2">
      <div className="mx-auto h-6 w-3/4 rounded bg-slate-50 ring-1 ring-slate-200" />
    </div>
  ),
  stack: () => (
    <div className="flex flex-col gap-1">
      {[1, 2, 3].map((i) => <div key={i} className="h-2 rounded bg-slate-200" style={{ width: `${60 + i * 10}%` }} />)}
    </div>
  ),
  aspectratio: () => (
    <div className="relative overflow-hidden rounded-md bg-slate-100" style={{ paddingBottom: "56.25%" }}>
      <div className="absolute inset-0 flex items-center justify-center text-[9px] text-slate-400">16 : 9</div>
    </div>
  ),
  scrollarea: () => (
    <div className="flex gap-1">
      <div className="flex flex-1 flex-col gap-0.5 rounded-md border border-slate-200 p-1">
        {[1, 2, 3, 4].map((i) => <div key={i} className="h-1 rounded bg-slate-100" />)}
      </div>
      <div className="w-1 rounded-full bg-slate-200"><div className="h-1/2 rounded-full bg-slate-400" /></div>
    </div>
  ),
  collapsible: () => (
    <div className="rounded-md border border-slate-200">
      <div className="flex items-center justify-between px-2 py-1">
        <span className="text-[10px] font-medium text-slate-700">Section</span>
        <svg className="h-2.5 w-2.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M19 9l-7 7-7-7" /></svg>
      </div>
      <div className="border-t border-slate-100 px-2 py-1">
        <div className="h-1 w-full rounded bg-slate-100" />
        <div className="mt-0.5 h-1 w-3/4 rounded bg-slate-100" />
      </div>
    </div>
  ),
  resizable: () => (
    <div className="flex h-10 overflow-hidden rounded-md border border-slate-200">
      <div className="flex-1 bg-slate-50 p-1"><div className="h-1 w-6 rounded bg-slate-200" /></div>
      <div className="w-1 cursor-col-resize bg-slate-300" />
      <div className="flex-1 bg-white p-1"><div className="h-1 w-6 rounded bg-slate-200" /></div>
    </div>
  ),
  bottomnav: () => (
    <div className="flex items-end gap-0 rounded-md border border-slate-200 bg-white">
      {["Home", "Search", "Profile"].map((l, i) => (
        <div key={l} className={cn("flex flex-1 flex-col items-center py-1 text-[7px]", i === 0 ? "text-slate-900 font-semibold" : "text-slate-400")}>
          <div className={cn("mb-0.5 h-2.5 w-2.5 rounded-sm", i === 0 ? "bg-slate-900" : "bg-slate-200")} />
          {l}
        </div>
      ))}
    </div>
  ),
  megamenu: () => (
    <div>
      <div className="flex gap-2 text-[9px] text-slate-500"><span className="font-medium text-slate-900">Products ▾</span><span>Pricing</span></div>
      <div className="mt-1 grid grid-cols-2 gap-1 rounded-md border border-slate-200 bg-white p-1.5">
        {["Analytics", "Platform", "API", "Support"].map((t) => <div key={t} className="rounded bg-slate-50 px-1 py-0.5 text-[8px] text-slate-600">{t}</div>)}
      </div>
    </div>
  ),

  /* ---- forms ---- */
  button: () => (
    <div className="flex flex-wrap gap-1">
      <MiniBtn v="primary">Primary</MiniBtn>
      <MiniBtn v="outline">Outline</MiniBtn>
      <MiniBtn v="ghost">Ghost</MiniBtn>
      <MiniBtn v="danger">Danger</MiniBtn>
    </div>
  ),
  input: () => (
    <div className="flex flex-col gap-0.5">
      <span className="text-[9px] font-medium text-slate-600">Email</span>
      <MiniInput placeholder="you@example.com" />
    </div>
  ),
  dropdown: () => (
    <div className="relative">
      <div className="flex items-center justify-between rounded-md border border-slate-300 bg-white px-2 py-1 text-[10px] text-slate-700">Select… <span className="text-slate-400">▾</span></div>
      <div className="mt-0.5 rounded-md border border-slate-200 bg-white py-0.5 shadow-sm">
        {["Option A", "Option B", "Option C"].map((o) => <div key={o} className="px-2 py-0.5 text-[9px] text-slate-600 hover:bg-slate-50">{o}</div>)}
      </div>
    </div>
  ),
  checkbox: () => (
    <div className="flex flex-col gap-1">
      {[true, false].map((c, i) => (
        <label key={i} className="flex items-center gap-1.5 text-[10px] text-slate-700">
          <div className={cn("flex h-3 w-3 items-center justify-center rounded border", c ? "border-slate-900 bg-slate-900" : "border-slate-300")}>
            {c && <svg className="h-2 w-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path d="M5 13l4 4L19 7" /></svg>}
          </div>
          {c ? "Checked" : "Unchecked"}
        </label>
      ))}
    </div>
  ),
  radio: () => (
    <div className="flex flex-col gap-1">
      {["Selected", "Other"].map((l, i) => (
        <label key={l} className="flex items-center gap-1.5 text-[10px] text-slate-700">
          <div className={cn("flex h-3 w-3 items-center justify-center rounded-full border", i === 0 ? "border-slate-900" : "border-slate-300")}>
            {i === 0 && <div className="h-1.5 w-1.5 rounded-full bg-slate-900" />}
          </div>
          {l}
        </label>
      ))}
    </div>
  ),
  switch: () => (
    <div className="flex items-center gap-2">
      <div className="relative h-4 w-7 rounded-full bg-slate-900"><div className="absolute right-0.5 top-0.5 h-3 w-3 rounded-full bg-white" /></div>
      <span className="text-[10px] text-slate-700">Enabled</span>
    </div>
  ),
  textarea: () => (
    <div className="rounded-md border border-slate-300 bg-white px-2 py-1">
      <div className="text-[9px] text-slate-400">Write your message…</div>
      <div className="mt-1 h-3" />
    </div>
  ),
  select: () => (
    <div className="flex flex-col gap-0.5">
      <span className="text-[9px] font-medium text-slate-600">Country</span>
      <div className="flex items-center justify-between rounded-md border border-slate-300 px-2 py-1 text-[10px] text-slate-700">United States <span className="text-slate-400">▾</span></div>
    </div>
  ),
  slider: () => (
    <div>
      <div className="flex justify-between text-[8px] text-slate-500"><span>Volume</span><span>75%</span></div>
      <div className="relative mt-1 h-1.5 rounded-full bg-slate-200">
        <div className="h-full w-3/4 rounded-full bg-slate-900" />
        <div className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-slate-900 bg-white" style={{ left: "75%" }} />
      </div>
    </div>
  ),
  searchinput: () => (
    <div className="flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1">
      <svg className="h-3 w-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.3-4.3" /></svg>
      <span className="text-[10px] text-slate-400">Search…</span>
    </div>
  ),
  passwordinput: () => (
    <div className="flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1">
      <span className="flex-1 text-[10px] tracking-widest text-slate-700">••••••••</span>
      <svg className="h-3 w-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
    </div>
  ),
  filedropzone: () => (
    <div className="flex flex-col items-center rounded-md border-2 border-dashed border-slate-300 bg-slate-50 py-3">
      <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" /></svg>
      <p className="mt-0.5 text-[9px] text-slate-500">Drop files here</p>
    </div>
  ),
  numberinput: () => (
    <div className="flex">
      <span className="rounded-l-md border border-r-0 border-slate-300 bg-slate-50 px-1.5 text-[10px] text-slate-600">−</span>
      <span className="border border-slate-300 bg-white px-3 py-0.5 text-center text-[10px] text-slate-900">42</span>
      <span className="rounded-r-md border border-l-0 border-slate-300 bg-slate-50 px-1.5 text-[10px] text-slate-600">+</span>
    </div>
  ),
  pininput: () => (
    <div className="flex gap-1">
      {["3", "7", "●", "●", "", ""].map((v, i) => (
        <div key={i} className={cn("flex h-6 w-5 items-center justify-center rounded border text-[10px] font-bold", v ? "border-slate-400 text-slate-900" : "border-slate-200 text-transparent")}>
          {v || "0"}
        </div>
      ))}
    </div>
  ),
  tagsinput: () => (
    <div className="flex flex-wrap items-center gap-1 rounded-md border border-slate-300 bg-white px-1.5 py-1">
      {["React", "Tailwind"].map((t) => (
        <span key={t} className="rounded bg-slate-100 px-1 py-0.5 text-[9px] text-slate-700">{t} <span className="text-slate-400">×</span></span>
      ))}
      <span className="text-[9px] text-slate-400">Add…</span>
    </div>
  ),
  togglegroup: () => (
    <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5">
      {["Day", "Week", "Month"].map((l, i) => (
        <span key={l} className={cn("rounded px-2 py-0.5 text-[9px] font-medium", i === 1 ? "bg-white text-slate-900 shadow-sm" : "text-slate-500")}>{l}</span>
      ))}
    </div>
  ),
  combobox: () => (
    <div>
      <div className="flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[10px]">
        <svg className="h-2.5 w-2.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.3-4.3" /></svg>
        <span className="text-slate-400">Search options…</span>
      </div>
      <div className="mt-0.5 rounded-md border border-slate-200 bg-white py-0.5 shadow-sm">
        {["React", "Vue", "Angular"].map((o, i) => <div key={o} className={cn("px-2 py-0.5 text-[9px]", i === 0 ? "bg-slate-50 font-medium text-slate-900" : "text-slate-600")}>{o}</div>)}
      </div>
    </div>
  ),
  formfield: () => (
    <div className="flex flex-col gap-0.5">
      <span className="text-[9px] font-medium text-slate-600">Username <span className="text-red-500">*</span></span>
      <MiniInput placeholder="Enter username" />
      <span className="text-[8px] text-slate-400">Must be unique</span>
    </div>
  ),
  filebutton: () => (
    <div className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[10px] font-medium text-slate-700">
      <svg className="h-2.5 w-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M12 4v16m8-8H4" /></svg>
      Upload file
    </div>
  ),
  colorswatch: () => (
    <div className="flex gap-1.5">
      {["#1e293b", "#3b82f6", "#10b981", "#f59e0b", "#ef4444"].map((c, i) => (
        <div key={c} className={cn("h-5 w-5 rounded-full", i === 0 && "ring-2 ring-slate-400 ring-offset-1")} style={{ backgroundColor: c }} />
      ))}
    </div>
  ),
  datepicker: () => (
    <div>
      <div className="flex items-center justify-between rounded-md border border-slate-300 bg-white px-2 py-1 text-[10px]">
        <span className="text-slate-700">Dec 16, 2026</span>
        <svg className="h-3 w-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
      </div>
    </div>
  ),

  /* ---- surfaces ---- */
  card: () => (
    <div className="rounded-lg border border-slate-200 bg-white">
      <div className="border-b border-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-900">Card Title</div>
      <div className="px-2 py-1.5"><div className="h-1 w-full rounded bg-slate-100" /><div className="mt-0.5 h-1 w-3/4 rounded bg-slate-100" /></div>
    </div>
  ),
  modal: () => (
    <div className="rounded-lg bg-slate-900/20 p-2">
      <div className="mx-auto w-4/5 rounded-lg border border-slate-200 bg-white shadow">
        <div className="flex items-center justify-between border-b border-slate-100 px-2 py-1">
          <span className="text-[9px] font-semibold text-slate-900">Dialog</span>
          <span className="text-[9px] text-slate-400">✕</span>
        </div>
        <div className="p-2"><div className="h-1 w-full rounded bg-slate-100" /></div>
        <div className="flex justify-end gap-1 border-t border-slate-100 px-2 py-1">
          <MiniBtn v="outline" sm>Cancel</MiniBtn>
          <MiniBtn sm>Save</MiniBtn>
        </div>
      </div>
    </div>
  ),
  tabs: () => (
    <div>
      <div className="flex border-b border-slate-200">
        {["General", "Settings", "Billing"].map((t, i) => (
          <span key={t} className={cn("px-2 py-1 text-[9px]", i === 0 ? "border-b-2 border-slate-900 font-semibold text-slate-900" : "text-slate-400")}>{t}</span>
        ))}
      </div>
      <div className="p-2"><div className="h-1.5 w-3/4 rounded bg-slate-100" /></div>
    </div>
  ),
  accordion: () => (
    <div className="divide-y divide-slate-200 rounded-lg border border-slate-200">
      <div className="px-2 py-1.5"><div className="flex items-center justify-between"><span className="text-[10px] font-medium text-slate-900">Section 1</span><span className="text-[8px] text-slate-400">▾</span></div><div className="mt-1 h-1 w-full rounded bg-slate-100" /></div>
      <div className="px-2 py-1.5"><div className="flex items-center justify-between"><span className="text-[10px] font-medium text-slate-500">Section 2</span><span className="text-[8px] text-slate-400">▸</span></div></div>
    </div>
  ),
  drawer: () => (
    <div className="flex h-14 gap-0 rounded-lg bg-slate-900/20">
      <div className="flex-1" />
      <div className="flex w-2/5 flex-col rounded-r-lg border-l border-slate-200 bg-white p-1.5">
        <div className="flex items-center justify-between"><span className="text-[9px] font-semibold text-slate-900">Drawer</span><span className="text-[8px] text-slate-400">✕</span></div>
        <div className="mt-1 h-1 w-full rounded bg-slate-100" />
      </div>
    </div>
  ),
  popover: () => (
    <div className="flex flex-col items-center">
      <div className="rounded-md border border-slate-200 bg-white px-2 py-1 shadow-sm">
        <div className="text-[9px] text-slate-600">Popover content</div>
      </div>
      <div className="h-1 w-px bg-slate-300" />
      <MiniBtn v="outline" sm>Trigger</MiniBtn>
    </div>
  ),
  confirmdialog: () => (
    <div className="rounded-lg bg-slate-900/20 p-2">
      <div className="mx-auto w-4/5 rounded-lg bg-white p-2 shadow">
        <p className="text-[9px] font-medium text-slate-900">Are you sure?</p>
        <p className="text-[8px] text-slate-500">This can't be undone.</p>
        <div className="mt-1.5 flex justify-end gap-1">
          <MiniBtn v="outline" sm>Cancel</MiniBtn>
          <MiniBtn v="danger" sm>Delete</MiniBtn>
        </div>
      </div>
    </div>
  ),
  sheet: () => (
    <div className="flex h-14 flex-col rounded-lg bg-slate-900/20">
      <div className="flex-1" />
      <div className="rounded-t-lg bg-white p-1.5">
        <div className="mx-auto mb-1 h-0.5 w-6 rounded-full bg-slate-300" />
        <div className="text-[9px] font-semibold text-slate-900">Bottom Sheet</div>
        <div className="mt-0.5 h-1 w-full rounded bg-slate-100" />
      </div>
    </div>
  ),
  commandpalette: () => (
    <div className="rounded-lg bg-slate-900/20 p-1.5">
      <div className="mx-auto w-11/12 overflow-hidden rounded-lg bg-white shadow">
        <div className="flex items-center gap-1 border-b border-slate-100 px-2 py-1">
          <svg className="h-2.5 w-2.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.3-4.3" /></svg>
          <span className="text-[9px] text-slate-400">Type a command…</span>
        </div>
        {["Dashboard", "Settings", "Logout"].map((c, i) => (
          <div key={c} className={cn("px-2 py-0.5 text-[9px]", i === 0 ? "bg-slate-50 text-slate-900" : "text-slate-600")}>{c}</div>
        ))}
      </div>
    </div>
  ),
  contextmenu: () => (
    <div className="inline-block rounded-md border border-slate-200 bg-white py-0.5 shadow-sm">
      {["Copy", "Paste", "Delete"].map((a, i) => (
        <div key={a} className={cn("px-3 py-0.5 text-[9px]", i === 2 ? "text-red-500" : "text-slate-700")}>{a}</div>
      ))}
    </div>
  ),
  hovercard: () => (
    <div className="flex flex-col items-center">
      <div className="rounded-lg border border-slate-200 bg-white p-2 shadow-sm">
        <div className="flex items-center gap-1.5">
          <div className="h-5 w-5 rounded-full bg-slate-200" />
          <div><div className="text-[9px] font-semibold text-slate-900">Jane Doe</div><div className="text-[7px] text-slate-400">Engineer</div></div>
        </div>
      </div>
      <span className="mt-0.5 text-[8px] text-blue-500 underline">hover me</span>
    </div>
  ),

  /* ---- feedback ---- */
  alert: () => (
    <div className="flex flex-col gap-1">
      {[
        { c: "border-blue-200 bg-blue-50 text-blue-800", l: "Info" },
        { c: "border-green-200 bg-green-50 text-green-800", l: "Success" },
        { c: "border-red-200 bg-red-50 text-red-800", l: "Error" },
      ].map((a) => (
        <div key={a.l} className={cn("rounded-md border px-2 py-0.5 text-[9px] font-medium", a.c)}>{a.l}: Something happened</div>
      ))}
    </div>
  ),
  badge: () => (
    <div className="flex gap-1">
      {[
        { c: "bg-green-100 text-green-700", l: "Active" },
        { c: "bg-yellow-100 text-yellow-700", l: "Pending" },
        { c: "bg-red-100 text-red-700", l: "Closed" },
        { c: "bg-slate-100 text-slate-700", l: "Draft" },
      ].map((b) => (
        <span key={b.l} className={cn("rounded-full px-1.5 py-0.5 text-[8px] font-medium", b.c)}>{b.l}</span>
      ))}
    </div>
  ),
  toast: () => (
    <div className="rounded-md border-l-[3px] border-l-green-500 bg-white px-2 py-1.5 shadow ring-1 ring-slate-100">
      <div className="text-[10px] font-semibold text-slate-900">Saved!</div>
      <div className="text-[8px] text-slate-500">Changes are live.</div>
    </div>
  ),
  toaster: () => (
    <div className="flex flex-col items-end gap-1">
      {[{ l: "Saved!", c: "border-l-green-500" }, { l: "Error", c: "border-l-red-500" }].map((t) => (
        <div key={t.l} className={cn("rounded-md border-l-[3px] bg-white px-2 py-0.5 text-[9px] shadow ring-1 ring-slate-100", t.c)}>{t.l}</div>
      ))}
    </div>
  ),
  spinner: () => (
    <div className="flex items-center gap-2">
      {["h-4 w-4", "h-6 w-6", "h-8 w-8"].map((s, i) => (
        <svg key={i} className={cn("animate-spin text-slate-600", s)} fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ))}
    </div>
  ),
  tooltip: () => (
    <div className="flex flex-col items-center">
      <div className="rounded bg-slate-900 px-2 py-0.5 text-[8px] text-white">Helpful tip</div>
      <div className="h-0 w-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-900" />
      <span className="mt-0.5 text-[9px] text-slate-500">Hover target</span>
    </div>
  ),
  progress: () => (
    <div>
      <div className="flex justify-between text-[8px] text-slate-500"><span>Progress</span><span>73%</span></div>
      <MiniBar pct={73} />
    </div>
  ),
  skeleton: () => (
    <div className="flex items-center gap-2">
      <div className="h-6 w-6 animate-pulse rounded-full bg-slate-200" />
      <div className="flex-1 space-y-1">
        <div className="h-1.5 w-3/4 animate-pulse rounded bg-slate-200" />
        <div className="h-1.5 w-1/2 animate-pulse rounded bg-slate-200" />
      </div>
    </div>
  ),
  emptystate: () => (
    <div className="flex flex-col items-center rounded-lg border border-dashed border-slate-200 py-4">
      <div className="h-6 w-6 rounded-full bg-slate-100 text-center text-[10px] leading-6 text-slate-400">?</div>
      <p className="mt-1 text-[10px] font-medium text-slate-600">No data yet</p>
      <p className="text-[8px] text-slate-400">Get started below</p>
    </div>
  ),
  banner: () => (
    <div className="flex items-center gap-2 rounded-md border-b border-blue-200 bg-blue-50 px-2 py-1">
      <span className="flex-1 text-[9px] text-blue-800">New version available! Check it out.</span>
      <span className="text-[9px] text-blue-500">✕</span>
    </div>
  ),
  callout: () => (
    <div className="flex gap-1.5 rounded-md border-l-[3px] border-l-blue-400 bg-blue-50 px-2 py-1.5">
      <span className="text-[10px]">ℹ</span>
      <div><div className="text-[9px] font-semibold text-slate-900">Note</div><div className="text-[8px] text-slate-600">Keep this in mind.</div></div>
    </div>
  ),
  countdown: () => (
    <div className="flex gap-1">
      {[{ v: "02", l: "Days" }, { v: "14", l: "Hrs" }, { v: "37", l: "Min" }, { v: "09", l: "Sec" }].map((u) => (
        <div key={u.l} className="flex flex-col items-center">
          <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-white">{u.v}</span>
          <span className="text-[7px] text-slate-400">{u.l}</span>
        </div>
      ))}
    </div>
  ),
  loadingoverlay: () => (
    <div className="flex h-12 items-center justify-center rounded-md bg-white/80 backdrop-blur-sm ring-1 ring-slate-200">
      <div className="flex flex-col items-center">
        <svg className="h-4 w-4 animate-spin text-slate-600" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
        <span className="mt-1 text-[8px] text-slate-500">Loading…</span>
      </div>
    </div>
  ),
  inlinealert: () => (
    <div className="flex flex-col gap-0.5">
      <span className="text-[9px] text-red-500">● This field is required</span>
      <span className="text-[9px] text-green-600">✓ Email is valid</span>
    </div>
  ),
  notificationitem: () => (
    <div className="flex items-start gap-1.5 rounded-md bg-blue-50/50 px-2 py-1.5">
      <div className="relative">
        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-[8px] text-slate-500">🔔</div>
        <div className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-blue-500" />
      </div>
      <div className="flex-1">
        <div className="text-[9px] font-semibold text-slate-900">New comment on PR</div>
        <div className="text-[8px] text-slate-500">2 min ago</div>
      </div>
    </div>
  ),

  /* ---- data-display ---- */
  avatar: () => (
    <div className="flex items-center gap-2">
      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-[8px] font-semibold text-slate-600">JD</div>
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-300 text-[9px] font-semibold text-slate-600">AB</div>
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-400 text-xs font-semibold text-white">XY</div>
    </div>
  ),
  table: () => (
    <div className="overflow-hidden rounded-md border border-slate-200 text-[9px]">
      <table className="w-full"><thead className="bg-slate-50"><tr><th className="px-2 py-1 text-left font-semibold text-slate-600">Name</th><th className="px-2 py-1 text-left font-semibold text-slate-600">Role</th></tr></thead>
        <tbody className="divide-y divide-slate-100"><tr><td className="px-2 py-1 text-slate-700">Alice</td><td className="px-2 py-1 text-slate-700">Admin</td></tr><tr><td className="px-2 py-1 text-slate-700">Bob</td><td className="px-2 py-1 text-slate-700">User</td></tr></tbody>
      </table>
    </div>
  ),
  pagination: () => (
    <div className="flex items-center gap-0.5">
      <span className="rounded px-1 py-0.5 text-[9px] text-slate-400">‹</span>
      {[1, 2, 3, "…", 9].map((p, i) => (
        <span key={i} className={cn("rounded px-1.5 py-0.5 text-[9px]", p === 2 ? "bg-slate-900 font-semibold text-white" : "text-slate-600")}>{p}</span>
      ))}
      <span className="rounded px-1 py-0.5 text-[9px] text-slate-600">›</span>
    </div>
  ),
  statcard: () => (
    <div className="rounded-lg border border-slate-200 bg-white p-2">
      <div className="text-[8px] text-slate-500">Revenue</div>
      <div className="text-sm font-bold text-slate-900">$12,340</div>
      <div className="text-[8px] text-green-600">↑ 12.5%</div>
    </div>
  ),
  rating: () => (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <svg key={s} className={cn("h-4 w-4", s <= 4 ? "text-yellow-400" : "text-slate-200")} fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
      ))}
    </div>
  ),
  timeline: () => (
    <div className="space-y-0">
      {["Created", "Reviewed", "Merged"].map((e, i) => (
        <div key={e} className="relative flex gap-2 pb-2">
          {i < 2 && <span className="absolute left-[5px] top-3 h-full w-px bg-slate-200" />}
          <Dot color={i === 2 ? "bg-green-500" : "bg-slate-400"} />
          <div><span className="text-[9px] font-medium text-slate-700">{e}</span></div>
        </div>
      ))}
    </div>
  ),
  descriptionlist: () => (
    <div className="space-y-1">
      {[["Name", "John Doe"], ["Email", "john@ex.com"]].map(([k, v]) => (
        <div key={k} className="flex justify-between">
          <span className="text-[9px] text-slate-500">{k}</span>
          <span className="text-[9px] font-medium text-slate-900">{v}</span>
        </div>
      ))}
    </div>
  ),
  chip: () => (
    <div className="flex gap-1">
      {["React", "TypeScript", "Tailwind"].map((c) => (
        <span key={c} className="inline-flex items-center gap-0.5 rounded-full bg-slate-100 px-1.5 py-0.5 text-[9px] text-slate-700">{c} <span className="text-slate-400 cursor-pointer">×</span></span>
      ))}
    </div>
  ),
  avatargroup: () => (
    <div className="flex -space-x-1.5">
      {["bg-blue-400", "bg-green-400", "bg-purple-400", "bg-orange-400"].map((c, i) => (
        <div key={i} className={cn("flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-[7px] font-bold text-white", c)}>{String.fromCharCode(65 + i)}</div>
      ))}
      <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-slate-100 text-[7px] font-bold text-slate-500">+3</div>
    </div>
  ),
  treeview: () => (
    <div className="text-[9px] text-slate-700">
      <div className="flex items-center gap-1"><span className="text-slate-400">▾</span><span className="font-medium">src</span></div>
      <div className="ml-3 flex items-center gap-1"><span className="text-slate-400">▸</span> components</div>
      <div className="ml-3 flex items-center gap-1"><span className="w-2" /> App.tsx</div>
      <div className="ml-3 flex items-center gap-1"><span className="w-2" /> main.tsx</div>
    </div>
  ),
  calendar: () => (
    <div className="rounded-md border border-slate-200 bg-white p-1.5">
      <div className="mb-1 flex items-center justify-between text-[9px]"><span className="text-slate-400">‹</span><span className="font-semibold text-slate-900">Dec 2026</span><span className="text-slate-400">›</span></div>
      <div className="grid grid-cols-7 gap-px text-center text-[7px]">
        {["S","M","T","W","T","F","S"].map((d) => <span key={d} className="text-slate-400">{d}</span>)}
        {Array.from({ length: 2 }, (_, i) => <span key={`e${i}`} />)}
        {Array.from({ length: 14 }, (_, i) => (
          <span key={i} className={cn("rounded py-px", i + 1 === 16 ? "bg-slate-900 font-bold text-white" : i + 1 === 15 ? "ring-1 ring-slate-300" : "text-slate-700")}>{i + 1}</span>
        ))}
      </div>
    </div>
  ),
  list: () => (
    <div className="rounded-md border border-slate-200 divide-y divide-slate-100">
      {["Inbox", "Drafts", "Sent"].map((l) => (
        <div key={l} className="flex items-center gap-1.5 px-2 py-1 text-[10px] text-slate-700">
          <div className="h-2 w-2 rounded bg-slate-200" />
          {l}
        </div>
      ))}
    </div>
  ),
  pricingcard: () => (
    <div className="rounded-lg border border-slate-200 bg-white p-2">
      <div className="text-[10px] font-semibold text-slate-900">Pro</div>
      <div className="text-sm font-bold text-slate-900">$29<span className="text-[8px] font-normal text-slate-400">/mo</span></div>
      <div className="mt-1 space-y-0.5">
        {["Unlimited projects", "Priority support"].map((f) => (
          <div key={f} className="flex items-center gap-1 text-[8px] text-slate-600">
            <svg className="h-2 w-2 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M5 13l4 4L19 7" /></svg>
            {f}
          </div>
        ))}
      </div>
    </div>
  ),
  testimonialcard: () => (
    <div className="rounded-lg border border-slate-200 bg-white p-2">
      <div className="text-[9px] italic text-slate-500">"Best framework I've used in years."</div>
      <div className="mt-1.5 flex items-center gap-1">
        <div className="h-4 w-4 rounded-full bg-slate-200" />
        <div><div className="text-[8px] font-semibold text-slate-900">Alex P.</div><div className="text-[7px] text-slate-400">Engineer</div></div>
      </div>
    </div>
  ),
  featurecard: () => (
    <div className="rounded-lg border border-slate-200 bg-white p-2">
      <div className="flex h-5 w-5 items-center justify-center rounded bg-slate-100 text-[10px] text-slate-500">⚡</div>
      <div className="mt-1 text-[10px] font-semibold text-slate-900">Lightning Fast</div>
      <div className="text-[8px] text-slate-500">Optimized for speed and performance.</div>
    </div>
  ),
  usercard: () => (
    <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2">
      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-200 text-[9px] font-semibold text-slate-600">JD</div>
      <div className="flex-1"><div className="text-[9px] font-semibold text-slate-900">Jane Doe</div><div className="text-[7px] text-slate-400">Product Designer</div></div>
    </div>
  ),
  metricbar: () => (
    <div className="space-y-1.5">
      {[{ l: "CPU", p: 72 }, { l: "Memory", p: 45 }].map((m) => (
        <div key={m.l}><div className="flex justify-between text-[8px]"><span className="text-slate-600">{m.l}</span><span className="font-medium text-slate-900">{m.p}%</span></div><MiniBar pct={m.p} /></div>
      ))}
    </div>
  ),
  activityfeed: () => (
    <div className="space-y-0">
      {[{ t: "Deployed v2.1", c: "bg-green-400" }, { t: "Merged PR #42", c: "bg-blue-400" }].map((a, i) => (
        <div key={a.t} className="relative flex gap-2 pb-2">
          {i === 0 && <span className="absolute left-[4px] top-3 h-full w-px bg-slate-200" />}
          <div className={cn("h-2.5 w-2.5 mt-0.5 shrink-0 rounded-full ring-2 ring-white", a.c)} />
          <div><div className="text-[9px] text-slate-700">{a.t}</div><div className="text-[7px] text-slate-400">2h ago</div></div>
        </div>
      ))}
    </div>
  ),
  filelist: () => (
    <div className="space-y-1">
      {[{ n: "report.pdf", s: "2.4 MB" }, { n: "photo.jpg", s: "1.1 MB" }].map((f) => (
        <div key={f.n} className="flex items-center gap-1.5 rounded-md border border-slate-200 px-2 py-1">
          <svg className="h-3 w-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
          <span className="flex-1 text-[9px] text-slate-700">{f.n}</span>
          <span className="text-[8px] text-slate-400">{f.s}</span>
        </div>
      ))}
    </div>
  ),
  sortableheader: () => (
    <div className="flex gap-3 border-b border-slate-200 pb-1 text-[9px] font-semibold text-slate-600">
      <span className="flex items-center gap-0.5">Name <span className="text-slate-900">↑</span></span>
      <span className="flex items-center gap-0.5 text-slate-400">Date <span className="text-slate-300">↕</span></span>
    </div>
  ),
  kanbancolumn: () => (
    <div className="w-full rounded-lg bg-slate-50 p-1.5">
      <div className="mb-1 flex items-center gap-1 text-[9px]"><span className="font-semibold text-slate-900">In Progress</span><span className="rounded-full bg-slate-200 px-1 text-[7px] text-slate-500">3</span></div>
      {["Task A", "Task B"].map((t) => (
        <div key={t} className="mb-1 rounded border border-slate-200 bg-white px-1.5 py-1 text-[8px] text-slate-700">{t}</div>
      ))}
    </div>
  ),
  stat: () => (
    <div>
      <div className="text-[7px] font-medium uppercase tracking-wider text-slate-400">Total Users</div>
      <div className="text-lg font-bold text-slate-900">8,492</div>
      <div className="text-[8px] text-slate-400">All time</div>
    </div>
  ),
  comparisontable: () => (
    <div className="overflow-hidden rounded-md border border-slate-200 text-[8px]">
      <table className="w-full"><thead className="bg-slate-50"><tr><th className="px-1.5 py-0.5 text-left text-slate-600">Feature</th><th className="px-1.5 py-0.5 text-center">Free</th><th className="px-1.5 py-0.5 text-center">Pro</th></tr></thead>
        <tbody className="divide-y divide-slate-100">
          <tr><td className="px-1.5 py-0.5 text-slate-600">Projects</td><td className="text-center">3</td><td className="text-center text-green-500">✓</td></tr>
          <tr><td className="px-1.5 py-0.5 text-slate-600">Support</td><td className="text-center text-slate-300">✕</td><td className="text-center text-green-500">✓</td></tr>
        </tbody>
      </table>
    </div>
  ),
  marquee: () => (
    <div className="overflow-hidden rounded-md border border-slate-200 bg-white px-2 py-1">
      <div className="flex gap-4 text-[9px] text-slate-500 animate-marquee-preview">
        {["React", "Tailwind", "TypeScript", "Fastify", "ForgeJS"].map((t) => <span key={t}>{t}</span>)}
      </div>
    </div>
  ),

  /* ---- utility ---- */
  copybutton: () => (
    <div className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] text-slate-600">
      <span className="font-mono text-slate-800">npm i forgejs</span>
      <svg className="h-3 w-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" /></svg>
    </div>
  ),
  kbd: () => (
    <div className="flex items-center gap-1">
      <kbd className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 text-[9px] font-mono font-medium text-slate-700 shadow-sm">⌘</kbd>
      <kbd className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 text-[9px] font-mono font-medium text-slate-700 shadow-sm">K</kbd>
    </div>
  ),
  codeblock: () => (
    <div className="rounded-md bg-slate-950 p-2 font-mono text-[9px] leading-relaxed text-slate-100">
      <div><span className="text-purple-400">const</span> app = <span className="text-yellow-300">forge</span>();</div>
      <div>app.<span className="text-blue-300">listen</span>(<span className="text-green-300">3000</span>);</div>
    </div>
  ),
  truncate: () => (
    <div>
      <span className="text-[10px] text-slate-700">This is a very long paragraph that keeps going and…</span>
      <button className="ml-0.5 text-[10px] font-medium text-slate-500">Show more</button>
    </div>
  ),
  highlight: () => (
    <span className="text-[10px] text-slate-700">Search results for <mark className="rounded-sm bg-yellow-200 px-0.5 text-yellow-900">React</mark> in documents</span>
  ),
  scrolltotop: () => (
    <div className="flex justify-end">
      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-white shadow">
        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M5 15l7-7 7 7" /></svg>
      </div>
    </div>
  ),
  themeswitcher: () => (
    <div className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white">
      <svg className="h-3.5 w-3.5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
    </div>
  ),
  visuallyhidden: () => (
    <div className="rounded-md border border-dashed border-slate-300 p-2 text-center">
      <span className="text-[9px] text-slate-400">Screen-reader only text</span>
      <div className="mt-0.5 text-[8px] italic text-slate-300">(visually hidden)</div>
    </div>
  ),
  stepperform: () => (
    <div>
      <div className="flex items-center gap-1 mb-1.5">
        {[1, 2, 3].map((n) => (
          <div key={n} className="flex items-center gap-1">
            <div className={cn("flex h-4 w-4 items-center justify-center rounded-full text-[8px] font-bold", n === 1 ? "bg-green-500 text-white" : n === 2 ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-500")}>{n === 1 ? "✓" : n}</div>
            {n < 3 && <div className="h-px w-3 bg-slate-200" />}
          </div>
        ))}
      </div>
      <div className="flex justify-between">
        <MiniBtn v="outline" sm>Back</MiniBtn>
        <MiniBtn sm>Next</MiniBtn>
      </div>
    </div>
  ),

  /* ---- charts ---- */
  barchart: () => (
    <div className="flex items-end gap-1 h-10">
      {[40, 70, 55, 90, 65, 80].map((h, i) => (
        <div key={i} className="flex-1 rounded-t bg-slate-700" style={{ height: `${h}%` }} />
      ))}
    </div>
  ),
  horizontalbarchart: () => (
    <div className="space-y-1">
      {[{ l: "A", w: 85 }, { l: "B", w: 60 }, { l: "C", w: 45 }].map((b) => (
        <div key={b.l} className="flex items-center gap-1"><span className="w-3 text-[8px] text-slate-500">{b.l}</span><div className="h-2 rounded bg-slate-700" style={{ width: `${b.w}%` }} /></div>
      ))}
    </div>
  ),
  linechart: () => (
    <svg viewBox="0 0 100 40" className="h-10 w-full">
      <polyline points="0,30 15,25 30,15 45,20 60,10 75,15 100,5" fill="none" stroke="#334155" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="0,30 15,25 30,15 45,20 60,10 75,15 100,5 100,40 0,40" fill="url(#lg)" opacity="0.1" />
      <defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#334155" /><stop offset="100%" stopColor="#334155" stopOpacity="0" /></linearGradient></defs>
    </svg>
  ),
  multilinechart: () => (
    <svg viewBox="0 0 100 40" className="h-10 w-full">
      <polyline points="0,30 25,20 50,25 75,10 100,15" fill="none" stroke="#334155" strokeWidth="1.5" />
      <polyline points="0,20 25,25 50,15 75,20 100,10" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3,2" />
    </svg>
  ),
  areachart: () => (
    <svg viewBox="0 0 100 40" className="h-10 w-full">
      <polygon points="0,35 20,25 40,30 60,15 80,20 100,10 100,40 0,40" fill="#334155" opacity="0.2" />
      <polygon points="0,38 20,30 40,35 60,25 80,30 100,20 100,40 0,40" fill="#94a3b8" opacity="0.2" />
    </svg>
  ),
  donutchart: () => (
    <div className="flex items-center gap-2">
      <svg viewBox="0 0 36 36" className="h-10 w-10">
        <circle cx="18" cy="18" r="14" fill="none" stroke="#e2e8f0" strokeWidth="4" />
        <circle cx="18" cy="18" r="14" fill="none" stroke="#334155" strokeWidth="4" strokeDasharray="60 40" strokeDashoffset="25" strokeLinecap="round" />
      </svg>
      <div className="text-[8px] text-slate-500"><div className="font-semibold text-slate-900">60%</div>Used</div>
    </div>
  ),
  piechart: () => (
    <div className="flex items-center gap-2">
      <svg viewBox="0 0 36 36" className="h-10 w-10">
        <circle cx="18" cy="18" r="18" fill="#e2e8f0" />
        <path d="M18 0 A18 18 0 1 1 5.1 30.9Z" fill="#334155" />
      </svg>
      <div className="space-y-0.5 text-[8px]">
        <div className="flex items-center gap-1"><div className="h-1.5 w-1.5 rounded-full bg-slate-700" /> 65%</div>
        <div className="flex items-center gap-1"><div className="h-1.5 w-1.5 rounded-full bg-slate-200" /> 35%</div>
      </div>
    </div>
  ),
  sparkline: () => (
    <svg viewBox="0 0 60 20" className="h-4 w-16">
      <polyline points="0,15 10,10 20,12 30,5 40,8 50,3 60,6" fill="none" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  progressring: () => (
    <svg viewBox="0 0 36 36" className="h-10 w-10">
      <circle cx="18" cy="18" r="14" fill="none" stroke="#e2e8f0" strokeWidth="4" />
      <circle cx="18" cy="18" r="14" fill="none" stroke="#334155" strokeWidth="4" strokeDasharray="66 34" strokeDashoffset="25" strokeLinecap="round" />
      <text x="18" y="20" textAnchor="middle" className="text-[8px] font-bold fill-slate-900">75%</text>
    </svg>
  ),
  radarchart: () => (
    <svg viewBox="0 0 60 60" className="h-12 w-12">
      <polygon points="30,5 55,22 48,52 12,52 5,22" fill="none" stroke="#e2e8f0" strokeWidth="0.5" />
      <polygon points="30,15 45,25 40,45 20,45 15,25" fill="#334155" opacity="0.15" stroke="#334155" strokeWidth="1" />
    </svg>
  ),
  heatmap: () => (
    <div className="grid grid-cols-7 gap-px">
      {[0, 2, 1, 3, 0, 1, 2, 3, 1, 0, 2, 3, 1, 2, 0, 3, 2, 1, 3, 0, 1].map((v, i) => (
        <div key={i} className={cn("h-2.5 w-2.5 rounded-sm", v === 0 ? "bg-slate-100" : v === 1 ? "bg-slate-300" : v === 2 ? "bg-slate-500" : "bg-slate-800")} />
      ))}
    </div>
  ),
};

// ---------------------------------------------------------------------------
// Wrapper component used by the gallery
// ---------------------------------------------------------------------------
export function ComponentPreview({ componentKey }: { componentKey: string }) {
  const render = PREVIEWS[componentKey];
  if (!render) {
    return (
      <div className="flex h-full items-center justify-center text-xs text-slate-300">
        No preview
      </div>
    );
  }
  return <>{render()}</>;
}
