import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot, apiSrcDir } from "../utils/project.js";
import { toPascalCase, toKebabCase } from "../utils/strings.js";

function adminListPage(model: string): string {
  const pascal = toPascalCase(model);
  const kebab = toKebabCase(model);
  return `import { useState, useEffect } from "react";

interface ${pascal} {
  id: string;
  [key: string]: unknown;
}

export default function Admin${pascal}List() {
  const [items, setItems] = useState<${pascal}[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 25;

  useEffect(() => {
    setLoading(true);
    fetch(\`/api/${kebab}?page=\${page}&per_page=\${perPage}&q=\${search}\`)
      .then((r) => r.json())
      .then((data) => {
        setItems(Array.isArray(data) ? data : data.data ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [page, search]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    await fetch(\`/api/${kebab}/\${id}\`, { method: "DELETE" });
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const columns = items.length > 0 ? Object.keys(items[0]).slice(0, 6) : ["id"];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">${pascal} Management</h1>
        <a href="/admin/${kebab}/create" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          + New ${pascal}
        </a>
      </div>

      <input
        type="text"
        placeholder="Search..."
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        className="w-full max-w-sm px-3 py-2 border rounded-lg mb-4"
      />

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading...</div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {columns.map((col) => (
                  <th key={col} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {col}
                  </th>
                ))}
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  {columns.map((col) => (
                    <td key={col} className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {String(item[col] ?? "")}
                    </td>
                  ))}
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm space-x-2">
                    <a href={\`/admin/${kebab}/\${item.id}\`} className="text-blue-600 hover:underline">Edit</a>
                    <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex justify-between items-center mt-4">
        <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
          className="px-3 py-1 border rounded disabled:opacity-50">Previous</button>
        <span className="text-sm text-gray-600">Page {page}</span>
        <button onClick={() => setPage((p) => p + 1)} disabled={items.length < perPage}
          className="px-3 py-1 border rounded disabled:opacity-50">Next</button>
      </div>
    </div>
  );
}
`;
}

function adminFormPage(model: string): string {
  const pascal = toPascalCase(model);
  const kebab = toKebabCase(model);
  return `import { useState, useEffect } from "react";

export default function Admin${pascal}Form({ id }: { id?: string }) {
  const [form, setForm] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetch(\`/api/${kebab}/\${id}\`)
      .then((r) => r.json())
      .then((data) => { setForm(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const method = id ? "PUT" : "POST";
    const url = id ? \`/api/${kebab}/\${id}\` : "/api/${kebab}";
    await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setSaving(false);
    window.location.href = "/admin/${kebab}";
  };

  if (loading) return <div className="p-6 text-center text-gray-500">Loading...</div>;

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">{id ? "Edit" : "Create"} ${pascal}</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        {Object.entries(form).filter(([k]) => k !== "id").map(([key, value]) => (
          <div key={key}>
            <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">{key}</label>
            <input
              type="text"
              value={value ?? ""}
              onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
        ))}
        <div className="flex gap-3">
          <button type="submit" disabled={saving}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
            {saving ? "Saving..." : "Save"}
          </button>
          <a href="/admin/${kebab}" className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</a>
        </div>
      </form>
    </div>
  );
}
`;
}

function adminLayout(models: string[]): string {
  const links = models.map((m) => {
    const pascal = toPascalCase(m);
    const kebab = toKebabCase(m);
    return `        <a href="/admin/${kebab}" className="block px-3 py-2 rounded hover:bg-gray-100 text-gray-700">${pascal}</a>`;
  }).join("\n");

  return `import { type ReactNode } from "react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen bg-gray-100">
      <aside className="w-64 bg-white border-r shadow-sm flex flex-col">
        <div className="p-4 border-b">
          <h2 className="text-lg font-bold text-gray-800">Admin Panel</h2>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          <a href="/admin" className="block px-3 py-2 rounded hover:bg-gray-100 text-gray-700 font-medium">Dashboard</a>
${links}
        </nav>
      </aside>
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
`;
}

export function registerAdminGenerateCommand(program: Command) {
  program
    .command("admin:generate")
    .description("Auto-generate CRUD admin panel pages from model names")
    .argument("<models...>", "Model names (e.g., User Post Product)")
    .action(async (models: string[]) => {
      const root = findProjectRoot(process.cwd());
      const webDir = path.join(root, "apps", "web");

      if (!(await fs.pathExists(webDir))) {
        log.error("No apps/web directory found.");
        process.exitCode = 1;
        return;
      }

      const adminDir = path.join(webDir, "src", "pages", "admin");
      await fs.ensureDir(adminDir);

      const layoutPath = path.join(adminDir, "AdminLayout.tsx");
      await fs.writeFile(layoutPath, adminLayout(models), "utf8");
      log.success("Created admin/AdminLayout.tsx");

      let generated = 0;
      for (const model of models) {
        const kebab = toKebabCase(model);
        const modelDir = path.join(adminDir, kebab);
        await fs.ensureDir(modelDir);

        const listPath = path.join(modelDir, "index.tsx");
        if (!(await fs.pathExists(listPath))) {
          await fs.writeFile(listPath, adminListPage(model), "utf8");
          generated++;
        }

        const formPath = path.join(modelDir, "form.tsx");
        if (!(await fs.pathExists(formPath))) {
          await fs.writeFile(formPath, adminFormPage(model), "utf8");
          generated++;
        }

        log.success(`Generated admin pages for ${toPascalCase(model)}`);
      }

      log.title(`Admin panel generated! (${generated} pages)`);
      console.log("  Layout: apps/web/src/pages/admin/AdminLayout.tsx");
      for (const model of models) {
        const kebab = toKebabCase(model);
        console.log(`  ${toPascalCase(model)}: admin/${kebab}/index.tsx + form.tsx`);
      }
      console.log("");
      console.log("  Wire routes in your router:");
      for (const model of models) {
        const kebab = toKebabCase(model);
        console.log(`    /admin/${kebab}       -> Admin${toPascalCase(model)}List`);
        console.log(`    /admin/${kebab}/:id   -> Admin${toPascalCase(model)}Form`);
      }
    });
}
