import { cn } from "@/lib/cn";

export interface ComparisonTableProps {
  features: string[];
  plans: { name: string; values: (boolean | string)[] }[];
  className?: string;
}

export function ComparisonTable({ features, plans, className }: ComparisonTableProps) {
  return (
    <div className={cn("overflow-x-auto rounded-xl border border-slate-200", className)}>
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-left font-semibold text-slate-600">Feature</th>
            {plans.map((plan) => (
              <th key={plan.name} className="px-4 py-3 text-center font-semibold text-slate-900">{plan.name}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {features.map((feature, i) => (
            <tr key={feature} className="hover:bg-slate-50">
              <td className="px-4 py-3 text-slate-700">{feature}</td>
              {plans.map((plan) => {
                const val = plan.values[i];
                return (
                  <td key={plan.name} className="px-4 py-3 text-center">
                    {typeof val === "boolean" ? (
                      val ? (
                        <svg className="mx-auto h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <svg className="mx-auto h-5 w-5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      )
                    ) : (
                      <span className="text-slate-700">{val}</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
