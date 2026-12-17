const releases = [
  {
    version: "1.3.0",
    date: "December 15, 2024",
    tag: "Latest",
    changes: [
      { type: "feature" as const, text: "Added real-time WebSocket support with channel management" },
      { type: "feature" as const, text: "New interactive CLI menu for browsing all commands" },
      { type: "feature" as const, text: "File storage abstraction with S3 and local drivers" },
      { type: "improvement" as const, text: "Improved admin dashboard with live data charts" },
      { type: "fix" as const, text: "Fixed session cookie handling on cross-origin requests" },
    ],
  },
  {
    version: "1.2.0",
    date: "November 28, 2024",
    tag: null,
    changes: [
      { type: "feature" as const, text: "GraphQL endpoint with Mercurius integration" },
      { type: "feature" as const, text: "API versioning with automatic route grouping" },
      { type: "improvement" as const, text: "Better TypeScript types for route handlers" },
      { type: "fix" as const, text: "Fixed migration timestamp collision on fast generation" },
      { type: "fix" as const, text: "Resolved MongoDB connection pool leak on hot reload" },
    ],
  },
  {
    version: "1.1.0",
    date: "November 10, 2024",
    tag: null,
    changes: [
      { type: "feature" as const, text: "Caching layer with Redis and in-memory drivers" },
      { type: "feature" as const, text: "Email templates with transactional mail support" },
      { type: "improvement" as const, text: "Reduced bundle size by 30% with tree shaking" },
      { type: "fix" as const, text: "Fixed dark mode flash on initial page load" },
    ],
  },
  {
    version: "1.0.0",
    date: "October 20, 2024",
    tag: null,
    changes: [
      { type: "feature" as const, text: "Initial release with 116 UI components" },
      { type: "feature" as const, text: "Full-stack scaffolding with Fastify + React" },
      { type: "feature" as const, text: "JWT and session auth with RBAC" },
      { type: "feature" as const, text: "Visual database designer" },
    ],
  },
];

const typeBadge: Record<string, { label: string; color: string }> = {
  feature: { label: "New", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  improvement: { label: "Improved", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  fix: { label: "Fixed", color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" },
};

export default function ChangelogPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Changelog</h1>
        <p className="mt-2 text-gray-500 dark:text-gray-400">
          All notable changes and updates to the platform.
        </p>
      </div>

      <div className="relative mt-12">
        {/* Timeline line */}
        <div className="absolute left-4 top-0 h-full w-px bg-gray-200 dark:bg-gray-700 md:left-1/2 md:-translate-x-px" />

        <div className="space-y-12">
          {releases.map((release, idx) => (
            <div key={release.version} className="relative">
              {/* Dot */}
              <div className="absolute left-4 top-1 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-white bg-blue-600 dark:border-gray-950 md:left-1/2" />

              <div className={`ml-10 md:ml-0 ${idx % 2 === 0 ? "md:mr-[52%]" : "md:ml-[52%]"}`}>
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">v{release.version}</h2>
                    {release.tag && (
                      <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                        {release.tag}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-gray-400">{release.date}</p>

                  <ul className="mt-4 space-y-2">
                    {release.changes.map((change, i) => {
                      const badge = typeBadge[change.type];
                      return (
                        <li key={i} className="flex items-start gap-2">
                          <span className={`mt-0.5 inline-block shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${badge.color}`}>
                            {badge.label}
                          </span>
                          <span className="text-sm text-gray-600 dark:text-gray-400">{change.text}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
