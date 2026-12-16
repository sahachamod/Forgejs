import { cn } from "@/lib/cn";

export interface TestimonialCardProps {
  quote: string;
  name: string;
  role?: string;
  avatarSrc?: string;
  className?: string;
}

export function TestimonialCard({ quote, name, role, avatarSrc, className }: TestimonialCardProps) {
  return (
    <div className={cn("flex flex-col rounded-xl border border-slate-200 bg-white p-6", className)}>
      <svg className="mb-3 h-6 w-6 text-slate-300" fill="currentColor" viewBox="0 0 24 24">
        <path d="M4.583 17.321C3.553 16.227 3 15 3 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311 1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 01-3.5 3.5 3.871 3.871 0 01-2.748-1.179zm10 0C13.553 16.227 13 15 13 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311 1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 01-3.5 3.5 3.871 3.871 0 01-2.748-1.179z" />
      </svg>
      <p className="flex-1 text-sm leading-relaxed text-slate-600">{quote}</p>
      <div className="mt-4 flex items-center gap-3">
        {avatarSrc ? (
          <img src={avatarSrc} alt={name} className="h-10 w-10 rounded-full object-cover" />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold text-slate-600">
            {name.split(" ").map((p) => p[0]).join("").slice(0, 2)}
          </div>
        )}
        <div>
          <p className="text-sm font-semibold text-slate-900">{name}</p>
          {role && <p className="text-xs text-slate-500">{role}</p>}
        </div>
      </div>
    </div>
  );
}
