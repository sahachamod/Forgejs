import { useState } from "react";
import { cn } from "@/lib/cn";

export interface UserProfilePageProps {
  className?: string;
}

export function UserProfilePage({ className }: UserProfilePageProps) {
  const [tab, setTab] = useState<"profile" | "security" | "notifications">("profile");
  const [name, setName] = useState("John Doe");
  const [email, setEmail] = useState("john@example.com");
  const [bio, setBio] = useState("Full-stack developer passionate about building great products.");
  const [saved, setSaved] = useState(false);

  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  const tabs = [
    { id: "profile" as const, label: "Profile" },
    { id: "security" as const, label: "Security" },
    { id: "notifications" as const, label: "Notifications" },
  ];

  const [notifs, setNotifs] = useState({ email_updates: true, marketing: false, security: true, weekly: true });

  return (
    <div className={cn("min-h-screen bg-slate-50", className)}>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-3xl px-6 py-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-200 text-xl font-bold text-slate-600">JD</div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{name}</h1>
              <p className="text-sm text-slate-500">{email}</p>
            </div>
          </div>
          <div className="mt-6 flex gap-6">
            {tabs.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)} className={cn("border-b-2 pb-2.5 text-sm font-medium transition", tab === t.id ? "border-slate-900 text-slate-900" : "border-transparent text-slate-400 hover:text-slate-600")}>{t.label}</button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-8">
        {tab === "profile" && (
          <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-sm font-semibold text-slate-900">Personal Information</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-500">Full Name</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-500">Email</label>
                  <input value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100" />
                </div>
              </div>
              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-medium text-slate-500">Bio</label>
                <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100 resize-none" />
              </div>
              <div className="mt-4 flex items-center gap-3">
                <button onClick={save} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800">Save Changes</button>
                {saved && <span className="text-xs font-medium text-emerald-600">Saved!</span>}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-sm font-semibold text-slate-900">Connected Accounts</h2>
              <div className="mt-4 space-y-3">
                {[{ name: "Google", connected: true }, { name: "GitHub", connected: true }, { name: "Slack", connected: false }].map((a) => (
                  <div key={a.name} className="flex items-center justify-between rounded-lg border border-slate-100 px-4 py-3">
                    <span className="text-sm font-medium text-slate-700">{a.name}</span>
                    <button className={cn("rounded-lg px-3 py-1 text-xs font-medium transition", a.connected ? "border border-slate-200 text-slate-500 hover:bg-slate-50" : "bg-slate-900 text-white hover:bg-slate-800")}>{a.connected ? "Disconnect" : "Connect"}</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "security" && (
          <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-sm font-semibold text-slate-900">Change Password</h2>
              <div className="mt-4 space-y-3 max-w-sm">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-500">Current Password</label>
                  <input type="password" placeholder="Enter current password" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-500">New Password</label>
                  <input type="password" placeholder="Min 8 characters" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-500">Confirm New Password</label>
                  <input type="password" placeholder="Repeat new password" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100" />
                </div>
                <button className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800">Update Password</button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-sm font-semibold text-slate-900">Two-Factor Authentication</h2>
              <p className="mt-1 text-xs text-slate-500">Add an extra layer of security to your account.</p>
              <button className="mt-4 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">Enable 2FA</button>
            </div>

            <div className="rounded-xl border border-red-100 bg-white p-6">
              <h2 className="text-sm font-semibold text-red-600">Danger Zone</h2>
              <p className="mt-1 text-xs text-slate-500">Permanently delete your account and all associated data.</p>
              <button className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100">Delete Account</button>
            </div>
          </div>
        )}

        {tab === "notifications" && (
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-sm font-semibold text-slate-900">Email Notifications</h2>
            <div className="mt-4 space-y-4">
              {([
                { key: "email_updates" as const, label: "Product updates", desc: "News about features and improvements" },
                { key: "marketing" as const, label: "Marketing emails", desc: "Promotions and special offers" },
                { key: "security" as const, label: "Security alerts", desc: "Important security notifications" },
                { key: "weekly" as const, label: "Weekly digest", desc: "Summary of your activity" },
              ]).map((n) => (
                <div key={n.key} className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-slate-700">{n.label}</div>
                    <div className="text-xs text-slate-400">{n.desc}</div>
                  </div>
                  <button onClick={() => setNotifs({ ...notifs, [n.key]: !notifs[n.key] })} className={cn("relative h-5 w-9 rounded-full transition", notifs[n.key] ? "bg-slate-900" : "bg-slate-200")}>
                    <span className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform", notifs[n.key] ? "translate-x-4" : "translate-x-0.5")} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
