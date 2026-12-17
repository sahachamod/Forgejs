import { useState } from "react";

const steps = [
  {
    title: "Welcome!",
    description: "Let's get your account set up. This will only take a minute.",
    fields: (
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Your name</label>
          <input type="text" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white" placeholder="John Doe" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Company name</label>
          <input type="text" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white" placeholder="Acme Inc." />
        </div>
      </div>
    ),
  },
  {
    title: "What brings you here?",
    description: "Help us tailor your experience.",
    fields: (
      <div className="space-y-3">
        {["Build a web app", "Build an API", "Prototype an idea", "Learn a new framework", "Other"].map((option) => (
          <label key={option} className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-4 hover:border-blue-300 dark:border-gray-700 dark:hover:border-blue-600">
            <input type="radio" name="purpose" className="h-4 w-4 text-blue-600" />
            <span className="text-sm text-gray-700 dark:text-gray-300">{option}</span>
          </label>
        ))}
      </div>
    ),
  },
  {
    title: "Choose your stack",
    description: "Pick the technologies you want to use.",
    fields: (
      <div className="grid grid-cols-2 gap-3">
        {[
          { name: "PostgreSQL", emoji: "🐘" },
          { name: "MySQL", emoji: "🐬" },
          { name: "SQLite", emoji: "📦" },
          { name: "MongoDB", emoji: "🍃" },
          { name: "JWT Auth", emoji: "🔑" },
          { name: "Session Auth", emoji: "🍪" },
          { name: "WebSocket", emoji: "🔌" },
          { name: "GraphQL", emoji: "◈" },
        ].map((tech) => (
          <label key={tech.name} className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 p-3 hover:border-blue-300 dark:border-gray-700 dark:hover:border-blue-600">
            <input type="checkbox" className="h-4 w-4 rounded text-blue-600" />
            <span className="text-lg">{tech.emoji}</span>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{tech.name}</span>
          </label>
        ))}
      </div>
    ),
  },
  {
    title: "You're all set!",
    description: "Your workspace is ready. Let's start building.",
    fields: (
      <div className="rounded-lg bg-green-50 p-6 text-center dark:bg-green-900/20">
        <div className="text-4xl">🎉</div>
        <h3 className="mt-3 text-lg font-semibold text-green-800 dark:text-green-300">Setup complete</h3>
        <p className="mt-1 text-sm text-green-600 dark:text-green-400">
          You can always change these settings later.
        </p>
      </div>
    ),
  },
];

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const step = steps[currentStep];
  const isLast = currentStep === steps.length - 1;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-6 dark:bg-gray-950">
      <div className="w-full max-w-lg">
        {/* Progress */}
        <div className="mb-8 flex gap-2">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                i <= currentStep ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-700"
              }`}
            />
          ))}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-700 dark:bg-gray-900">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
            Step {currentStep + 1} of {steps.length}
          </p>
          <h2 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">{step.title}</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{step.description}</p>

          <div className="mt-6">{step.fields}</div>

          <div className="mt-8 flex items-center justify-between">
            <button
              onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
              disabled={currentStep === 0}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Back
            </button>
            <button
              onClick={() => {
                if (isLast) {
                  window.location.href = "/";
                } else {
                  setCurrentStep((s) => s + 1);
                }
              }}
              className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              {isLast ? "Get started" : "Continue"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
