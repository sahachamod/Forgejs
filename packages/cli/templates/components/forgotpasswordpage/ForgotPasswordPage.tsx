import { useState, type FormEvent } from "react";
import { cn } from "@/lib/cn";

export interface ForgotPasswordPageProps {
  onSubmit?: (email: string) => void;
  appName?: string;
  signInHref?: string;
  className?: string;
}

export function ForgotPasswordPage({
  onSubmit,
  appName = "YourApp",
  signInHref = "/signin",
  className,
}: ForgotPasswordPageProps) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handle = (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    onSubmit?.(email);
    setTimeout(() => { setLoading(false); setSent(true); }, 1200);
  };

  return (
    <div className={cn("flex min-h-screen items-center justify-center bg-slate-50 px-4", className)}>
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900">
            <span className="text-lg font-bold text-white">{appName.charAt(0)}</span>
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900">Reset your password</h1>
          <p className="mt-1 text-sm text-slate-500">Enter your email and we'll send you a reset link.</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          {sent ? (
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100">
                <svg className="h-6 w-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
              <h2 className="text-base font-semibold text-slate-900">Check your email</h2>
              <p className="mt-1 text-sm text-slate-500">We sent a reset link to <span className="font-medium text-slate-700">{email}</span></p>
              <button onClick={() => setSent(false)} className="mt-4 text-sm font-medium text-slate-500 hover:text-slate-900 transition">Didn't receive it? Try again</button>
            </div>
          ) : (
            <form onSubmit={handle} className="space-y-4">
              <div>
                <label htmlFor="fp-email" className="mb-1.5 block text-sm font-medium text-slate-700">Email address</label>
                <input id="fp-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100" />
              </div>
              <button type="submit" disabled={loading}
                className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:opacity-60">
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
            </form>
          )}
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          <a href={signInHref} className="font-medium text-slate-900 hover:underline">&larr; Back to Sign In</a>
        </p>
      </div>
    </div>
  );
}
