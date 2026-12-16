import { cn } from "@/lib/cn";

export interface LandingPageProps {
  appName?: string;
  className?: string;
}

const features = [
  { title: "Lightning Fast", desc: "Optimized for speed. Build and deploy in seconds, not minutes.", icon: "M13 10V3L4 14h7v7l9-11h-7z" },
  { title: "Fully Typed", desc: "End-to-end TypeScript. Catch bugs before they ship.", icon: "M8.5 7L4 12l4.5 5M15.5 7L20 12l-4.5 5M13.5 4.5l-3 15" },
  { title: "API Ready", desc: "Auto-generated REST API with validation, auth, and docs.", icon: "M5 12h14M12 5l7 7-7 7" },
  { title: "Database Toolkit", desc: "Migrations, seeds, and a visual schema designer built in.", icon: "M4 7v10c0 1.1.9 2 2 2h12a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H6a2 2 0 00-2 2z" },
  { title: "Auth Included", desc: "JWT auth with roles, guards, and session management.", icon: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" },
  { title: "One Command", desc: "Scaffold, build, and deploy with a single CLI command.", icon: "M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" },
];

const testimonials = [
  { name: "Sarah Chen", role: "CTO at Meridian", text: "Shipped our MVP in 3 days instead of 3 weeks. The developer experience is unmatched." },
  { name: "Marcus Reeves", role: "Lead Engineer at Nova", text: "The best full-stack framework I've used. Everything just works out of the box." },
  { name: "Priya Sharma", role: "Founder at Lumis", text: "We migrated from Next.js and cut our boilerplate by 70%. Couldn't be happier." },
];

const plans = [
  { name: "Starter", price: "Free", desc: "For side projects", features: ["5 projects", "Community support", "Basic components", "CLI access"] },
  { name: "Pro", price: "$19", desc: "For professionals", features: ["Unlimited projects", "Priority support", "All components", "Database designer", "API client SDK"], popular: true },
  { name: "Team", price: "$49", desc: "For growing teams", features: ["Everything in Pro", "Team collaboration", "Custom branding", "SSO integration", "Dedicated support"] },
];

export function LandingPage({ appName = "YourApp", className }: LandingPageProps) {
  return (
    <div className={cn("min-h-screen bg-white", className)}>
      {/* Nav */}
      <nav className="border-b border-slate-100">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900"><span className="text-sm font-bold text-white">{appName.charAt(0)}</span></div>
            <span className="font-bold text-slate-900">{appName}</span>
          </div>
          <div className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm text-slate-500 hover:text-slate-900 transition">Features</a>
            <a href="#testimonials" className="text-sm text-slate-500 hover:text-slate-900 transition">Testimonials</a>
            <a href="#pricing" className="text-sm text-slate-500 hover:text-slate-900 transition">Pricing</a>
          </div>
          <div className="flex items-center gap-3">
            <a href="/signin" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition">Sign in</a>
            <a href="/signup" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800">Get Started</a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-4xl px-6 py-24 text-center">
        <div className="mb-4 inline-block rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">Now in public beta</div>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl md:text-6xl">Build full-stack apps<br /><span className="text-slate-400">in record time</span></h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-slate-500">The modern TypeScript framework that handles the boring parts so you can focus on what matters. API, database, auth, and UI &mdash; all wired up.</p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <a href="/signup" className="rounded-lg bg-slate-900 px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800">Start Building Free</a>
          <a href="#features" className="rounded-lg border border-slate-200 px-6 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50">See Features</a>
        </div>
        <div className="mt-6 text-xs text-slate-400">No credit card required &middot; Free tier available</div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-slate-100 bg-slate-50 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-12 text-center">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Everything you need</h2>
            <p className="mt-2 text-slate-500">Batteries included. No assembly required.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="rounded-xl border border-slate-200 bg-white p-6 transition hover:shadow-md">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
                  <svg className="h-5 w-5 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={f.icon} /></svg>
                </div>
                <h3 className="text-sm font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-12 text-center">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Loved by developers</h2>
            <p className="mt-2 text-slate-500">Don&rsquo;t just take our word for it.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {testimonials.map((t) => (
              <div key={t.name} className="rounded-xl border border-slate-200 bg-white p-6">
                <p className="text-sm text-slate-600">&ldquo;{t.text}&rdquo;</p>
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">{t.name.split(" ").map(n => n[0]).join("")}</div>
                  <div>
                    <div className="text-sm font-medium text-slate-900">{t.name}</div>
                    <div className="text-xs text-slate-400">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-t border-slate-100 bg-slate-50 py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-12 text-center">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Simple pricing</h2>
            <p className="mt-2 text-slate-500">Start free, upgrade when you need to.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {plans.map((p) => (
              <div key={p.name} className={cn("rounded-xl border bg-white p-6 transition", p.popular ? "border-slate-900 ring-1 ring-slate-900 shadow-lg" : "border-slate-200")}>
                {p.popular && <div className="mb-3 inline-block rounded-full bg-slate-900 px-2.5 py-0.5 text-[10px] font-bold text-white">Most popular</div>}
                <h3 className="text-lg font-bold text-slate-900">{p.name}</h3>
                <p className="text-sm text-slate-500">{p.desc}</p>
                <div className="mt-4"><span className="text-3xl font-bold text-slate-900">{p.price}</span>{p.price !== "Free" && <span className="text-sm text-slate-400">/month</span>}</div>
                <ul className="mt-6 space-y-2">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-slate-600">
                      <svg className="h-4 w-4 shrink-0 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      {f}
                    </li>
                  ))}
                </ul>
                <button className={cn("mt-6 w-full rounded-lg py-2.5 text-sm font-medium transition", p.popular ? "bg-slate-900 text-white hover:bg-slate-800" : "border border-slate-200 text-slate-700 hover:bg-slate-50")}>
                  {p.price === "Free" ? "Get Started" : "Subscribe"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-900"><span className="text-[10px] font-bold text-white">{appName.charAt(0)}</span></div>
            <span className="text-sm font-semibold text-slate-900">{appName}</span>
          </div>
          <div className="flex gap-6 text-sm text-slate-500">
            <a href="#" className="hover:text-slate-900 transition">Docs</a>
            <a href="#" className="hover:text-slate-900 transition">GitHub</a>
            <a href="#" className="hover:text-slate-900 transition">Twitter</a>
            <a href="#" className="hover:text-slate-900 transition">Privacy</a>
          </div>
          <p className="text-xs text-slate-400">&copy; {new Date().getFullYear()} {appName}. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
