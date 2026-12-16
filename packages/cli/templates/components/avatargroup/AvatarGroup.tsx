import { cn } from "@/lib/cn";

export interface AvatarGroupItem {
  name: string;
  src?: string;
}

export interface AvatarGroupProps {
  items: AvatarGroupItem[];
  max?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = { sm: "h-8 w-8 text-xs", md: "h-10 w-10 text-sm", lg: "h-12 w-12 text-base" };

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");
}

export function AvatarGroup({ items, max = 5, size = "md", className }: AvatarGroupProps) {
  const visible = items.slice(0, max);
  const overflow = items.length - max;
  const sc = sizeClasses[size];

  return (
    <div className={cn("flex -space-x-2", className)}>
      {visible.map((item) =>
        item.src ? (
          <img key={item.name} src={item.src} alt={item.name} className={cn("rounded-full border-2 border-white object-cover", sc)} />
        ) : (
          <div key={item.name} className={cn("flex items-center justify-center rounded-full border-2 border-white bg-slate-200 font-semibold text-slate-600", sc)}>
            {initials(item.name)}
          </div>
        )
      )}
      {overflow > 0 && (
        <div className={cn("flex items-center justify-center rounded-full border-2 border-white bg-slate-100 font-semibold text-slate-500", sc)}>
          +{overflow}
        </div>
      )}
    </div>
  );
}
