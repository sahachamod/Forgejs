import { useState } from "react";

const plans = [
  { name: "Free", price: "$0", period: "/month", features: ["1 project", "1 GB storage", "Community support", "Basic analytics"], current: false },
  { name: "Pro", price: "$19", period: "/month", features: ["Unlimited projects", "50 GB storage", "Priority support", "Advanced analytics", "Custom domain"], current: true },
  { name: "Enterprise", price: "$99", period: "/month", features: ["Everything in Pro", "Unlimited storage", "Dedicated support", "SSO & SAML", "SLA guarantee", "Custom integrations"], current: false },
];

const invoices = [
  { id: "INV-001", date: "Dec 1, 2024", amount: "$19.00", status: "Paid" },
  { id: "INV-002", date: "Nov 1, 2024", amount: "$19.00", status: "Paid" },
  { id: "INV-003", date: "Oct 1, 2024", amount: "$19.00", status: "Paid" },
  { id: "INV-004", date: "Sep 1, 2024", amount: "$19.00", status: "Paid" },
];

export default function BillingPage() {
  const [annual, setAnnual] = useState(false);

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Billing</h1>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Manage your subscription and billing information.
      </p>

      {/* Current Plan */}
      <div className="mt-8 rounded-lg border border-blue-200 bg-blue-50 p-6 dark:border-blue-800 dark:bg-blue-900/20">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Pro Plan</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">$19/month &middot; Renews on Jan 1, 2025</p>
          </div>
          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
            Active
          </span>
        </div>
        <div className="mt-4 flex gap-3">
          <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            Upgrade plan
          </button>
          <button className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800">
            Cancel subscription
          </button>
        </div>
      </div>

      {/* Plan Toggle */}
      <div className="mt-10 flex items-center justify-center gap-3">
        <span className={`text-sm ${!annual ? "font-semibold text-gray-900 dark:text-white" : "text-gray-500"}`}>Monthly</span>
        <button
          onClick={() => setAnnual(!annual)}
          className={`relative h-6 w-11 rounded-full transition-colors ${annual ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-600"}`}
        >
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${annual ? "left-[22px]" : "left-0.5"}`} />
        </button>
        <span className={`text-sm ${annual ? "font-semibold text-gray-900 dark:text-white" : "text-gray-500"}`}>
          Annual <span className="text-green-600 dark:text-green-400">(save 20%)</span>
        </span>
      </div>

      {/* Plans */}
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-xl border p-6 ${
              plan.current
                ? "border-blue-500 ring-2 ring-blue-500/20 dark:border-blue-400"
                : "border-gray-200 dark:border-gray-700"
            }`}
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{plan.name}</h3>
            <div className="mt-2">
              <span className="text-3xl font-bold text-gray-900 dark:text-white">
                {annual ? `$${Math.round(parseInt(plan.price.slice(1)) * 0.8)}` : plan.price}
              </span>
              <span className="text-sm text-gray-500">{plan.period}</span>
            </div>
            <ul className="mt-6 space-y-3">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <span className="mt-0.5 text-green-500">&#10003;</span>
                  {f}
                </li>
              ))}
            </ul>
            <button
              className={`mt-6 w-full rounded-lg px-4 py-2 text-sm font-medium ${
                plan.current
                  ? "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
              disabled={plan.current}
            >
              {plan.current ? "Current plan" : "Select plan"}
            </button>
          </div>
        ))}
      </div>

      {/* Payment Method */}
      <div className="mt-12">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Payment method</h2>
        <div className="mt-4 flex items-center justify-between rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-14 items-center justify-center rounded bg-gray-100 text-xs font-bold text-gray-500 dark:bg-gray-800">
              VISA
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">&bull;&bull;&bull;&bull; 4242</p>
              <p className="text-xs text-gray-500">Expires 12/26</p>
            </div>
          </div>
          <button className="text-sm text-blue-600 hover:underline dark:text-blue-400">Update</button>
        </div>
      </div>

      {/* Invoices */}
      <div className="mt-12">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Invoice history</h2>
        <div className="mt-4 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
              <tr>
                <th className="px-6 py-3">Invoice</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-t border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
                  <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">{inv.id}</td>
                  <td className="px-6 py-3 text-gray-500 dark:text-gray-400">{inv.date}</td>
                  <td className="px-6 py-3 text-gray-900 dark:text-white">{inv.amount}</td>
                  <td className="px-6 py-3">
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-right">
                    <button className="text-sm text-blue-600 hover:underline dark:text-blue-400">Download</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
