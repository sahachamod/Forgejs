type LogoProps = {
  className?: string;
};

/**
 * A simple, dependency-free mark: an anvil-inspired silhouette (forging - get it)
 * in a rounded square. Swap this file for your own branding whenever you like.
 */
export function Logo({ className = "h-14 w-14" }: LogoProps) {
  return (
    <div className={`flex items-center justify-center rounded-2xl bg-slate-900 ${className}`}>
      <svg viewBox="0 0 24 24" fill="none" className="h-[55%] w-[55%]">
        <path
          d="M4 8.5h7l2.5-2.5H19a1 1 0 0 1 1 1V9a1 1 0 0 1-1 1h-3.5L13 12.5V15h2a1 1 0 0 1 1 1v1H7v-1a1 1 0 0 1 1-1h2v-2.5L7.5 9.5H4a1 1 0 0 1-1-1V9.5a1 1 0 0 1 1-1Z"
          fill="white"
        />
        <rect x="7" y="17.5" width="9" height="1.5" rx="0.75" fill="white" fillOpacity="0.6" />
      </svg>
    </div>
  );
}
