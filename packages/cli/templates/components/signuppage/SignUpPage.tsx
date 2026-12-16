import { useState, type FormEvent, useMemo, useEffect } from "react";
import { cn } from "@/lib/cn";

export interface SignUpPageProps {
  onSubmit?: (data: { name: string; email: string; password: string }) => void;
  logoUrl?: string;
  appName?: string;
  signInHref?: string;
  className?: string;
  /** URL for the decorative side-panel background image. */
  coverUrl?: string;
}

/* ------------------------------------------------------------------ */
/*  Animated grid background                                          */
/* ------------------------------------------------------------------ */
function GridBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />
      <div className="absolute -top-1/4 right-0 h-[600px] w-[600px] rounded-full bg-indigo-500/[0.06] blur-[120px]" />
      <div className="absolute -bottom-1/4 left-0 h-[500px] w-[500px] rounded-full bg-white/[0.03] blur-[100px]" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Feature list for the brand panel                                  */
/* ------------------------------------------------------------------ */
const FEATURES = [
  {
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
        <path d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: "Lightning fast setup",
    desc: "Get started in under 2 minutes with zero configuration.",
  },
  {
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
        <path d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: "Enterprise-grade security",
    desc: "SOC 2 compliant with end-to-end encryption.",
  },
  {
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
        <path d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: "Team collaboration",
    desc: "Invite your team and manage roles effortlessly.",
  },
  {
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
        <path d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: "Powerful analytics",
    desc: "Real-time dashboards to track what matters.",
  },
];

/* ------------------------------------------------------------------ */
/*  Password strength meter                                           */
/* ------------------------------------------------------------------ */
function passwordStrength(pw: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { score: 1, label: "Weak", color: "#ef4444" };
  if (score <= 2) return { score: 2, label: "Fair", color: "#f59e0b" };
  if (score <= 3) return { score: 3, label: "Good", color: "#3b82f6" };
  return { score: 4, label: "Strong", color: "#22c55e" };
}

function PasswordStrengthBar({ password }: { password: string }) {
  const { score, label, color } = useMemo(() => passwordStrength(password), [password]);
  if (!password) return null;
  return (
    <div className="mt-2 flex items-center gap-2">
      <div className="flex flex-1 gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-1 flex-1 rounded-full transition-all duration-300"
            style={{ backgroundColor: i <= score ? color : "#e2e8f0" }}
          />
        ))}
      </div>
      <span className="text-[11px] font-medium transition-colors duration-300" style={{ color }}>
        {label}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Social icons                                                      */
/* ------------------------------------------------------------------ */
const GoogleIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

const GitHubIcon = () => (
  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
  </svg>
);

const AppleIcon = () => (
  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
  </svg>
);

/* ------------------------------------------------------------------ */
/*  Animated step indicator                                           */
/* ------------------------------------------------------------------ */
function StepIndicator({ step }: { step: number }) {
  return (
    <div className="mb-8 flex items-center gap-2">
      {[1, 2].map((s) => (
        <div key={s} className="flex items-center gap-2">
          <div
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all duration-300",
              s < step
                ? "bg-emerald-500 text-white"
                : s === step
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-400"
            )}
          >
            {s < step ? (
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              s
            )}
          </div>
          {s < 2 && (
            <div className="h-px w-8 transition-colors duration-300" style={{ backgroundColor: step > 1 ? "#22c55e" : "#e2e8f0" }} />
          )}
        </div>
      ))}
      <span className="ml-2 text-xs font-medium text-slate-400">
        {step === 1 ? "Account details" : "Set password"}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */
export function SignUpPage({
  onSubmit,
  logoUrl,
  appName = "YourApp",
  signInHref = "/signin",
  coverUrl,
  className,
}: SignUpPageProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [terms, setTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const [slideDir, setSlideDir] = useState<"left" | "right">("left");
  const [visible, setVisible] = useState(true);

  const triggerShake = () => { setShake(true); setTimeout(() => setShake(false), 600); };

  const goStep2 = () => {
    if (!name.trim() || !email.trim()) {
      setError("Please fill in your name and email.");
      triggerShake();
      return;
    }
    setError("");
    setSlideDir("left");
    setVisible(false);
    setTimeout(() => { setStep(2); setVisible(true); }, 250);
  };

  const goBack = () => {
    setError("");
    setSlideDir("right");
    setVisible(false);
    setTimeout(() => { setStep(1); setVisible(true); }, 250);
  };

  const handle = (e: FormEvent) => {
    e.preventDefault();
    if (step === 1) { goStep2(); return; }
    setError("");
    if (password.length < 8) { setError("Password must be at least 8 characters."); triggerShake(); return; }
    if (!terms) { setError("Please accept the terms to continue."); triggerShake(); return; }
    setLoading(true);
    onSubmit?.({ name, email, password });
    setTimeout(() => setLoading(false), 1500);
  };

  const inputCls =
    "w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-slate-900 focus:bg-white focus:ring-4 focus:ring-slate-900/5";

  /* Auto-focus first input when step changes */
  useEffect(() => {
    const id = step === 1 ? "su-name" : "su-pw";
    setTimeout(() => document.getElementById(id)?.focus(), 300);
  }, [step]);

  return (
    <div className={cn("flex min-h-screen", className)}>
      {/* ==================== LEFT — Brand panel ==================== */}
      <div className="relative hidden w-[480px] shrink-0 flex-col justify-between overflow-hidden bg-slate-900 p-10 lg:flex xl:w-[520px]">
        <GridBackground />

        {coverUrl && (
          <img
            src={coverUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity"
          />
        )}

        {/* logo */}
        <div className="relative z-10 flex items-center gap-3">
          {logoUrl ? (
            <img src={logoUrl} alt={appName} className="h-8 w-8 rounded-lg" />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 backdrop-blur">
              <span className="text-sm font-bold text-white">{appName.charAt(0)}</span>
            </div>
          )}
          <span className="text-sm font-semibold tracking-wide text-white">{appName}</span>
        </div>

        {/* features */}
        <div className="relative z-10 space-y-6">
          <h2 className="text-xl font-bold text-white">Everything you need to build faster.</h2>
          {FEATURES.map((f) => (
            <div key={f.title} className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white/80">
                {f.icon}
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{f.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-white/50">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* trust badges */}
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-xs text-white/30">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
              <path d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            SOC 2 Compliant · GDPR Ready · 256-bit SSL
          </div>
        </div>
      </div>

      {/* ==================== RIGHT — Form ==================== */}
      <div className="flex flex-1 flex-col bg-white">
        {/* top bar — mobile logo only */}
        <div className="flex items-center px-6 py-5 sm:px-10 lg:hidden">
          <div className="flex items-center gap-2">
            {logoUrl ? (
              <img src={logoUrl} alt={appName} className="h-7 w-7 rounded-lg" />
            ) : (
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900">
                <span className="text-xs font-bold text-white">{appName.charAt(0)}</span>
              </div>
            )}
            <span className="text-sm font-semibold text-slate-900">{appName}</span>
          </div>
        </div>

        {/* form area */}
        <div className="flex flex-1 items-center justify-center px-6 pb-10 sm:px-10">
          <div className={cn("w-full max-w-[400px]", shake && "animate-[shake_0.5s_ease-in-out]")}>
            <StepIndicator step={step} />

            <div className="mb-8">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {step === 1 ? "Create your account" : "Set your password"}
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                {step === 1
                  ? "Start your free trial. No credit card required."
                  : "Choose a strong password to secure your account."}
              </p>
            </div>

            {/* error */}
            {error && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 8v4m0 4h.01" strokeLinecap="round" />
                </svg>
                {error}
              </div>
            )}

            {/* step transition wrapper */}
            <div
              className="transition-all duration-250"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible
                  ? "translateX(0)"
                  : slideDir === "left"
                    ? "translateX(-16px)"
                    : "translateX(16px)",
              }}
            >
              <form onSubmit={handle} className="space-y-4">
                {step === 1 ? (
                  <>
                    {/* social logins */}
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { icon: <GoogleIcon />, label: "Google" },
                        { icon: <GitHubIcon />, label: "GitHub" },
                        { icon: <AppleIcon />, label: "Apple" },
                      ].map((s) => (
                        <button
                          key={s.label}
                          type="button"
                          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-medium text-slate-700 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:shadow-sm active:scale-[0.98]"
                        >
                          {s.icon}
                          <span className="hidden sm:inline">{s.label}</span>
                        </button>
                      ))}
                    </div>

                    <div className="my-6 flex items-center gap-4">
                      <div className="h-px flex-1 bg-slate-200" />
                      <span className="text-xs font-medium text-slate-400">or continue with email</span>
                      <div className="h-px flex-1 bg-slate-200" />
                    </div>

                    {/* name */}
                    <div>
                      <label htmlFor="su-name" className="mb-1.5 block text-sm font-medium text-slate-700">
                        Full name
                      </label>
                      <div className="relative">
                        <svg className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                          <path d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <input
                          id="su-name"
                          type="text"
                          required
                          autoComplete="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="John Doe"
                          className={cn(inputCls, "pl-10")}
                        />
                      </div>
                    </div>

                    {/* email */}
                    <div>
                      <label htmlFor="su-email" className="mb-1.5 block text-sm font-medium text-slate-700">
                        Work email
                      </label>
                      <div className="relative">
                        <svg className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                          <path d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <input
                          id="su-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@company.com"
                          className={cn(inputCls, "pl-10")}
                        />
                      </div>
                    </div>

                    {/* continue button */}
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-900/20 active:scale-[0.98]"
                    >
                      Continue
                    </button>
                  </>
                ) : (
                  <>
                    {/* logged-in-as chip */}
                    <div className="mb-2 flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">
                        {name.split(" ").map((w) => w[0]?.toUpperCase()).join("").slice(0, 2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">{name}</p>
                        <p className="truncate text-xs text-slate-500">{email}</p>
                      </div>
                      <button type="button" onClick={goBack} className="text-xs font-medium text-slate-500 hover:text-slate-900">
                        Change
                      </button>
                    </div>

                    {/* password */}
                    <div>
                      <label htmlFor="su-pw" className="mb-1.5 block text-sm font-medium text-slate-700">
                        Password
                      </label>
                      <div className="relative">
                        <svg className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                          <path d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <input
                          id="su-pw"
                          type={showPw ? "text" : "password"}
                          required
                          autoComplete="new-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Minimum 8 characters"
                          className={cn(inputCls, "pl-10 pr-10")}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPw(!showPw)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
                          tabIndex={-1}
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                            {showPw ? (
                              <path d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" strokeLinecap="round" strokeLinejoin="round" />
                            ) : (
                              <>
                                <path d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" />
                              </>
                            )}
                          </svg>
                        </button>
                      </div>
                      <PasswordStrengthBar password={password} />
                      <div className="mt-2 space-y-1">
                        {[
                          { test: password.length >= 8, label: "At least 8 characters" },
                          { test: /[A-Z]/.test(password) && /[a-z]/.test(password), label: "Upper & lowercase letters" },
                          { test: /\d/.test(password), label: "At least one number" },
                          { test: /[^A-Za-z0-9]/.test(password), label: "Special character (!@#$...)" },
                        ].map((r) => (
                          <div key={r.label} className="flex items-center gap-2 text-xs">
                            {password ? (
                              r.test ? (
                                <svg className="h-3.5 w-3.5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                  <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                              ) : (
                                <svg className="h-3.5 w-3.5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                  <circle cx="12" cy="12" r="10" />
                                </svg>
                              )
                            ) : (
                              <div className="h-3.5 w-3.5 rounded-full border border-slate-200" />
                            )}
                            <span className={cn("transition-colors", password && r.test ? "text-emerald-600" : "text-slate-400")}>
                              {r.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* terms */}
                    <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition hover:border-slate-300">
                      <input
                        type="checkbox"
                        checked={terms}
                        onChange={(e) => setTerms(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900/20"
                      />
                      <span className="text-xs leading-relaxed text-slate-500">
                        I agree to the{" "}
                        <a href="#" className="font-semibold text-slate-700 hover:underline">Terms of Service</a> and{" "}
                        <a href="#" className="font-semibold text-slate-700 hover:underline">Privacy Policy</a>
                      </span>
                    </label>

                    {/* submit */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="relative w-full overflow-hidden rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-900/20 active:scale-[0.98] disabled:opacity-60"
                    >
                      {loading ? (
                        <span className="flex items-center justify-center gap-2">
                          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                          Creating account…
                        </span>
                      ) : (
                        "Create account"
                      )}
                    </button>

                    {/* back link */}
                    <button type="button" onClick={goBack} className="w-full py-2 text-center text-sm font-medium text-slate-500 hover:text-slate-900">
                      ← Back
                    </button>
                  </>
                )}
              </form>
            </div>

            {/* footer */}
            <p className="mt-8 text-center text-xs text-slate-400">
              By creating an account, you agree to our{" "}
              <a href="#" className="text-slate-600 hover:underline">Terms</a>{" "}
              and{" "}
              <a href="#" className="text-slate-600 hover:underline">Privacy Policy</a>.
            </p>

            <p className="mt-6 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <a href={signInHref} className="font-semibold text-slate-900 hover:underline">
                Sign in
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* shake animation */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
      `}</style>
    </div>
  );
}
