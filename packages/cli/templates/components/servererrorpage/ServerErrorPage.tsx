export default function ServerErrorPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-6 dark:bg-gray-950">
      <div className="text-center">
        <p className="text-7xl font-extrabold text-red-600 dark:text-red-400">500</p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-5xl">
          Server error
        </h1>
        <p className="mt-4 max-w-md text-base leading-7 text-gray-600 dark:text-gray-400">
          Something went wrong on our end. We've been notified and are working on a fix.
          Please try again in a few minutes.
        </p>
        <div className="mt-10 flex items-center justify-center gap-x-4">
          <button
            onClick={() => window.location.reload()}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Try again
          </button>
          <a
            href="/"
            className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
          >
            Go home
          </a>
        </div>
        <p className="mt-8 text-xs text-gray-400 dark:text-gray-600">
          If this keeps happening, contact support with error code: {Date.now().toString(36).toUpperCase()}
        </p>
      </div>
    </div>
  );
}
