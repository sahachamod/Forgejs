import { cn } from "@/lib/cn";

export interface UserCardProps {
  name: string;
  email?: string;
  role?: string;
  avatarSrc?: string;
  actions?: React.ReactNode;
  className?: string;
}

export function UserCard({ name, email, role, avatarSrc, actions, className }: UserCardProps) {
  return (
    <div className={cn("flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4", className)}>
      {avatarSrc ? (
        <img src={avatarSrc} alt={name} className="h-12 w-12 rounded-full object-cover" />
      ) : (
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold text-slate-600">
          {name.split(" ").filter(Boolean).map((p) => p[0]).join("").slice(0, 2).toUpperCase()}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="truncate text-sm font-semibold text-slate-900">{name}</p>
        {role && <p className="text-xs text-slate-500">{role}</p>}
        {email && <p className="truncate text-xs text-slate-400">{email}</p>}
      </div>
      {actions && <div className="shrink-0">{actions}</div>}
    </div>
  );
}
