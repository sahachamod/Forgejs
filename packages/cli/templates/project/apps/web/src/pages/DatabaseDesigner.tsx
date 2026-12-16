import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { Logo } from "../components/Logo";
import { routeEdges, toPath, labelPoint, type Point } from "../utils/erdRouting";

type ColumnType = "string" | "integer" | "bigint" | "boolean" | "text" | "date" | "datetime" | "timestamp" | "float" | "decimal" | "json" | "uuid" | "enum";
type Column = { name: string; type: ColumnType; nullable: boolean; unique: boolean; defaultVal: string; isPrimary: boolean; isIndex: boolean; enumValues: string };
type Relation = { from: string; fromCol: string; to: string; toCol: string; type: "one-to-one" | "one-to-many" | "many-to-many" };
type Table = { id: string; name: string; columns: Column[]; x: number; y: number };
type MainTab = "tables" | "add-table" | "sql-editor" | "erd";

const TYPES: ColumnType[] = ["string", "integer", "bigint", "boolean", "text", "date", "datetime", "timestamp", "float", "decimal", "json", "uuid", "enum"];

function newCol(name = "", type: ColumnType = "string"): Column {
  return { name, type, nullable: false, unique: false, defaultVal: "", isPrimary: false, isIndex: false, enumValues: "" };
}

function makeId() { return "t_" + crypto.randomUUID().slice(0, 12); }

function escSqlId(name: string): string { return '"' + name.replace(/"/g, '""') + '"'; }
function escJs(s: string): string { return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"'); }

// --- SQL Parser ---
function parseSql(sql: string): { tables: Table[]; relations: Relation[] } {
  const tables: Table[] = [];
  const relations: Relation[] = [];
  const cleaned = sql.replace(/--[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
  const tableRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?[`"']?(\w+)[`"']?\s*\(([^]*?)\)\s*(?:ENGINE|CHARSET|COLLATE|;|\))/gi;
  let match: RegExpExecArray | null;
  const colBottom = [60, 60, 60];
  while ((match = tableRegex.exec(cleaned)) !== null) {
    const tblName = match[1].toLowerCase();
    const body = match[2];
    const cols: Column[] = [];
    const lines = body.split(",").map(l => l.trim()).filter(Boolean);
    const constraintLines: string[] = [];
    const colLines: string[] = [];
    for (const line of lines) {
      const upper = line.toUpperCase().replace(/\s+/g, " ");
      if (upper.startsWith("PRIMARY KEY") || upper.startsWith("UNIQUE") || upper.startsWith("INDEX") || upper.startsWith("KEY ") || upper.startsWith("CONSTRAINT") || upper.startsWith("FOREIGN KEY") || upper.startsWith("CHECK")) constraintLines.push(line);
      else colLines.push(line);
    }
    const pkCols = new Set<string>(); const uniqueCols = new Set<string>(); const indexCols = new Set<string>();
    for (const cl of constraintLines) {
      const upper = cl.toUpperCase();
      const colsInParens = cl.match(/\(([^)]+)\)/);
      if (!colsInParens) continue;
      const colNames = colsInParens[1].split(",").map(c => c.trim().replace(/[`"']/g, "").toLowerCase());
      if (upper.includes("PRIMARY KEY")) colNames.forEach(c => pkCols.add(c));
      else if (upper.includes("UNIQUE")) { if (colNames.length === 1) uniqueCols.add(colNames[0]); }
      else if (upper.match(/^(INDEX|KEY\s)/)) colNames.forEach(c => indexCols.add(c));
      if (upper.includes("FOREIGN KEY") && upper.includes("REFERENCES")) {
        const fkMatch = cl.match(/FOREIGN\s+KEY\s*\([`"']?(\w+)[`"']?\)\s*REFERENCES\s+[`"']?(\w+)[`"']?\s*\([`"']?(\w+)[`"']?\)/i);
        if (fkMatch) relations.push({ from: tblName, fromCol: fkMatch[1].toLowerCase(), to: fkMatch[2].toLowerCase(), toCol: fkMatch[3].toLowerCase(), type: "one-to-many" });
      }
    }
    for (const cl of colLines) {
      const parts = cl.trim().match(/^[`"']?(\w+)[`"']?\s+(.+)$/);
      if (!parts) continue;
      const colName = parts[1].toLowerCase();
      const def = parts[2]; const upper = def.toUpperCase();
      let colType: ColumnType = "string";
      const typeMatch = upper.match(/^(INT|INTEGER|BIGINT|SMALLINT|TINYINT|MEDIUMINT|SERIAL|BIGSERIAL|BOOLEAN|BOOL|TEXT|MEDIUMTEXT|LONGTEXT|DATE|DATETIME|TIMESTAMP|TIMESTAMPTZ|FLOAT|DOUBLE|REAL|DECIMAL|NUMERIC|JSON|JSONB|UUID|CHAR|VARCHAR|CHARACTER\s+VARYING|ENUM)\b/);
      if (typeMatch) {
        const t = typeMatch[1].replace(/\s+/g, " ");
        if (/^(INT|INTEGER|SMALLINT|TINYINT|MEDIUMINT)$/.test(t)) colType = "integer";
        else if (/^(BIGINT|SERIAL|BIGSERIAL)$/.test(t)) colType = "bigint";
        else if (/^(BOOLEAN|BOOL)$/.test(t)) colType = "boolean";
        else if (/^(TEXT|MEDIUMTEXT|LONGTEXT)$/.test(t)) colType = "text";
        else if (t === "DATE") colType = "date";
        else if (t === "DATETIME") colType = "datetime";
        else if (/^(TIMESTAMP|TIMESTAMPTZ)$/.test(t)) colType = "timestamp";
        else if (/^(FLOAT|DOUBLE|REAL)$/.test(t)) colType = "float";
        else if (/^(DECIMAL|NUMERIC)$/.test(t)) colType = "decimal";
        else if (/^(JSON|JSONB)$/.test(t)) colType = "json";
        else if (t === "UUID") colType = "uuid";
        else if (t === "ENUM") colType = "enum";
      }
      let enumValues = "";
      if (colType === "enum") { const ev = def.match(/ENUM\s*\(([^)]+)\)/i); if (ev) enumValues = ev[1].replace(/['"]/g, "").trim(); }
      const isPrimary = upper.includes("PRIMARY KEY") || pkCols.has(colName);
      const nullable = !upper.includes("NOT NULL") && !isPrimary;
      const unique = upper.includes("UNIQUE") || uniqueCols.has(colName);
      const isIndex = indexCols.has(colName);
      let defaultVal = "";
      const defMatch = def.match(/DEFAULT\s+('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|\S+)/i);
      if (defMatch) { defaultVal = defMatch[1].replace(/^['"]|['"]$/g, ""); if (/^(NULL|CURRENT_TIMESTAMP|NOW\(\))$/i.test(defaultVal)) defaultVal = ""; }
      if (upper.includes("REFERENCES")) {
        const refMatch = def.match(/REFERENCES\s+[`"']?(\w+)[`"']?\s*\([`"']?(\w+)[`"']?\)/i);
        if (refMatch) relations.push({ from: tblName, fromCol: colName, to: refMatch[1].toLowerCase(), toCol: refMatch[2].toLowerCase(), type: "one-to-many" });
      }
      cols.push({ name: colName, type: colType, nullable, unique, defaultVal, isPrimary, isIndex, enumValues });
    }
    for (const r of relations) if (r.from === tblName) r.type = detectType(cols, r.fromCol);
    if (cols.length > 0) {
      const slot = colBottom.indexOf(Math.min(...colBottom));
      tables.push({ id: makeId(), name: tblName, columns: cols, x: 60 + slot * (CARD_W + 120), y: colBottom[slot] });
      colBottom[slot] += cardH(cols.length) + 80;
    }
  }
  return { tables, relations };
}

// --- SQL Generator ---
function generateSql(tables: Table[], relations: Relation[]): string {
  const sqlTypeMap: Record<ColumnType, string> = {
    string: "VARCHAR(255)", integer: "INTEGER", bigint: "BIGINT", boolean: "BOOLEAN", text: "TEXT", date: "DATE", datetime: "DATETIME", timestamp: "TIMESTAMP", float: "FLOAT", decimal: "DECIMAL(10,2)", json: "JSON", uuid: "UUID", enum: "VARCHAR(50)",
  };
  let out = "-- Generated by ForgeJS Database Designer\n\n";
  for (const t of tables) {
    out += `CREATE TABLE ${escSqlId(t.name)} (\n`;
    const lines: string[] = []; const pks: string[] = [];
    for (const c of t.columns) {
      let line = `  ${escSqlId(c.name)}`;
      if (c.isPrimary && (c.type === "bigint" || c.type === "integer")) line += c.type === "bigint" ? " BIGSERIAL" : " SERIAL";
      else if (c.type === "enum" && c.enumValues) { const vals = c.enumValues.split(",").map(v => `'${v.trim().replace(/'/g, "''")}'`).join(", "); line += ` VARCHAR(50) CHECK (${escSqlId(c.name)} IN (${vals}))`; }
      else line += " " + (sqlTypeMap[c.type] || "VARCHAR(255)");
      if (!c.nullable && !c.isPrimary) line += " NOT NULL";
      if (c.unique) line += " UNIQUE";
      if (c.defaultVal) line += ` DEFAULT ${c.defaultVal}`;
      if (c.isPrimary) pks.push(c.name);
      lines.push(line);
    }
    if (pks.length) lines.push(`  PRIMARY KEY (${pks.map(p => escSqlId(p)).join(", ")})`);
    for (const r of relations.filter(r => r.from === t.name)) lines.push(`  FOREIGN KEY (${escSqlId(r.fromCol)}) REFERENCES ${escSqlId(r.to)} (${escSqlId(r.toCol)}) ON DELETE CASCADE`);
    out += lines.join(",\n") + "\n);\n\n";
  }
  for (const t of tables) for (const c of t.columns) if (c.isIndex && !c.isPrimary) out += `CREATE INDEX ${escSqlId("idx_" + t.name + "_" + c.name)} ON ${escSqlId(t.name)} (${escSqlId(c.name)});\n`;
  return out;
}

function generateMigration(tables: Table[], relations: Relation[]): string {
  let out = `import { Knex } from "knex";\n\nexport async function up(knex: Knex): Promise<void> {\n`;
  for (const t of tables) {
    out += `  await knex.schema.createTable("${escJs(t.name)}", (table) => {\n`;
    for (const c of t.columns) {
      let line = "    table";
      if (c.isPrimary && (c.type === "bigint" || c.type === "integer")) line += c.type === "bigint" ? `.bigIncrements("${escJs(c.name)}")` : `.increments("${escJs(c.name)}")`;
      else if (c.type === "enum") { const vals = c.enumValues.split(",").map(v => `"${escJs(v.trim())}"`).join(", "); line += `.enum("${escJs(c.name)}", [${vals}])`; }
      else { const m: Record<string, string> = { string: "string", integer: "integer", bigint: "bigInteger", boolean: "boolean", text: "text", date: "date", datetime: "dateTime", timestamp: "timestamp", float: "float", decimal: "decimal", json: "jsonb", uuid: "uuid" }; line += `.${m[c.type] || "string"}("${escJs(c.name)}")`; }
      if (c.nullable) line += ".nullable()"; if (c.unique) line += ".unique()"; if (c.defaultVal) line += `.defaultTo(${c.defaultVal})`; if (c.isPrimary && c.type !== "bigint" && c.type !== "integer") line += ".primary()"; if (c.isIndex) line += ".index()";
      out += line + ";\n";
    }
    out += `  });\n\n`;
  }
  for (const r of relations) out += `  await knex.schema.alterTable("${escJs(r.from)}", (table) => {\n    table.foreign("${escJs(r.fromCol)}").references("${escJs(r.toCol)}").inTable("${escJs(r.to)}").onDelete("CASCADE");\n  });\n\n`;
  out += `}\n\nexport async function down(knex: Knex): Promise<void> {\n`;
  for (const t of [...tables].reverse()) out += `  await knex.schema.dropTableIfExists("${escJs(t.name)}");\n`;
  out += `}\n`;
  return out;
}

function generateModel(table: Table): string {
  const className = table.name.split("_").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join("");
  const tsTypes: Record<string, string> = { string: "string", integer: "number", bigint: "number", boolean: "boolean", text: "string", date: "Date", datetime: "Date", timestamp: "Date", float: "number", decimal: "number", json: "Record<string, unknown>", uuid: "string", enum: "string" };
  let out = `import { Model } from "../Model";\n\nexport class ${className} extends Model {\n  static tableName = "${table.name}";\n\n`;
  for (const c of table.columns) out += `  ${c.name}${c.nullable ? "?" : "!"}: ${tsTypes[c.type] || "string"};\n`;
  return out + `}\n`;
}

function detectType(cols: Column[], fk: string): Relation["type"] {
  const col = cols.find(c => c.name === fk);
  const pks = cols.filter(c => c.isPrimary);
  return col && (col.unique || (col.isPrimary && pks.length === 1)) ? "one-to-one" : "one-to-many";
}

function autoDetectRelations(tables: Table[], existing: Relation[]): Relation[] {
  const newRels: Relation[] = [];
  const names = new Set(tables.map(t => t.name));
  const keys = new Set(existing.map(r => `${r.from}.${r.fromCol}->${r.to}.${r.toCol}`));
  for (const t of tables) for (const c of t.columns) {
    if (!c.name.endsWith("_id") || c.isPrimary) continue;
    const ref = c.name.slice(0, -3);
    const match = [ref + "s", ref + "es", ref.replace(/y$/, "") + "ies", ref].find(n => names.has(n) && n !== t.name);
    if (match) {
      const pk = tables.find(tt => tt.name === match)?.columns.find(col => col.isPrimary);
      if (pk) { const key = `${t.name}.${c.name}->${match}.${pk.name}`; if (!keys.has(key)) { newRels.push({ from: t.name, fromCol: c.name, to: match, toCol: pk.name, type: detectType(t.columns, c.name) }); keys.add(key); } }
    }
  }
  return newRels;
}

const REL_LABELS: Record<string, string> = { "one-to-one": "1 : 1", "one-to-many": "1 : N", "many-to-many": "N : N" };
const REL_STROKE: Record<string, string> = { "one-to-one": "#6366f1", "one-to-many": "#0ea5e9", "many-to-many": "#a855f7" };
// [referencing (FK) end, referenced end]
const REL_ENDS: Record<string, [string, string]> = { "one-to-one": ["1", "1"], "one-to-many": ["N", "1"], "many-to-many": ["N", "N"] };
const CARD_W = 280;
const HDR = 36;
const ROW = 30;
const FOOT = 28;
const cardH = (cols: number) => HDR + cols * ROW + FOOT + 2;

function rowY(t: Table, col: string): number {
  const i = t.columns.findIndex(c => c.name === col);
  return t.y + 1 + HDR + (i < 0 ? 0 : i) * ROW + ROW / 2;
}

function RelationLines({ tables, relations, dragging, activeTable, onRemove, onChangeType }: { tables: Table[]; relations: Relation[]; dragging: boolean; activeTable: string | null; onRemove: (idx: number) => void; onChangeType: (idx: number, type: Relation["type"]) => void }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const routes = useMemo(() => {
    const boxOf = (t: Table) => ({ x: t.x, y: t.y, w: CARD_W, h: cardH(t.columns.length) });
    const valid = relations.flatMap((rel, idx) => {
      const src = tables.find(t => t.name === rel.from);
      const tgt = tables.find(t => t.name === rel.to);
      if (!src || !tgt) return [];
      if (!src.columns.some(c => c.name === rel.fromCol) || !tgt.columns.some(c => c.name === rel.toCol)) return [];
      return [{ rel, idx, edge: { src: boxOf(src), sy: rowY(src, rel.fromCol), tgt: boxOf(tgt), ty: rowY(tgt, rel.toCol), key: `${rel.to}.${rel.toCol}` } }];
    });
    const paths = routeEdges(tables.map(boxOf), valid.map(v => v.edge), dragging);
    return valid.map((v, i) => ({ rel: v.rel, idx: v.idx, pts: paths[i] as Point[] }));
  }, [tables, relations, dragging]);

  if (routes.length === 0) return null;
  const isActive = (r: { rel: Relation; idx: number }) => hovered !== null ? r.idx === hovered : r.rel.from === activeTable || r.rel.to === activeTable;
  const focused = routes.some(isActive);
  const width = Math.max(3000, ...tables.map(t => t.x + CARD_W + 300));
  const height = Math.max(3000, ...tables.map(t => t.y + cardH(t.columns.length) + 300));

  return (
    <>
      {/* lines sit under the cards */}
      <svg className="pointer-events-none absolute left-0 top-0" style={{ width, height, zIndex: 1 }}>
        {routes.map(r => {
          const d = toPath(r.pts);
          return (
            <g key={r.idx}>
              <path d={d} stroke={REL_STROKE[r.rel.type] || "#94a3b8"} strokeWidth="1.5" fill="none" strokeLinecap="round" opacity={focused ? 0.15 : 0.7} />
              <path d={d} stroke="transparent" strokeWidth="12" fill="none" style={{ pointerEvents: "stroke" }} onMouseEnter={() => setHovered(r.idx)} onMouseLeave={() => setHovered(null)} />
            </g>
          );
        })}
      </svg>
      {/* endpoints, plus the highlighted relations, sit on top */}
      <svg className="pointer-events-none absolute left-0 top-0" style={{ width, height, zIndex: 20 }}>
        {routes.map(r => {
          const color = REL_STROKE[r.rel.type] || "#94a3b8";
          const active = isActive(r);
          const [sx, sy] = r.pts[0];
          const [tx, ty] = r.pts[r.pts.length - 1];
          const [lx, ly] = labelPoint(r.pts);
          return (
            <g key={r.idx} opacity={focused && !active ? 0.25 : 1}>
              {active && <path d={toPath(r.pts)} stroke={color} strokeWidth="2.25" fill="none" strokeLinecap="round" />}
              {([[r.pts[0], r.pts[1]], [r.pts[r.pts.length - 1], r.pts[r.pts.length - 2]]] as const).map(([[x, y], [nx]], end) => {
                const cx = x + (Math.sign(nx - x) || 1) * 8;
                return (
                  <g key={end}>
                    <circle cx={cx} cy={y} r={active ? 8.5 : 7.5} fill={active ? color : "white"} stroke={color} strokeWidth="1.25" />
                    <text x={cx} y={y + 3} textAnchor="middle" fontSize="8.5" fontWeight="700" fill={active ? "white" : color} className="select-none">{(REL_ENDS[r.rel.type] || REL_ENDS["one-to-many"])[end]}</text>
                  </g>
                );
              })}
              {hovered === r.idx && (
                <g className="pointer-events-auto" onMouseEnter={() => setHovered(r.idx)} onMouseLeave={() => setHovered(null)}>
                  <rect x={lx - 66} y={ly - 16} width="156" height="32" fill="transparent" />
                  <rect x={lx - 60} y={ly - 12} width="144" height="24" rx="12" fill="white" stroke="#e2e8f0" />
                  {(Object.keys(REL_LABELS) as Relation["type"][]).map((type, k) => {
                    const on = type === r.rel.type;
                    return (
                      <g key={type} className="cursor-pointer" data-rel-type={type} onClick={e => { e.stopPropagation(); onChangeType(r.idx, type); }}>
                        <rect x={lx - 57 + k * 38} y={ly - 9} width="36" height="18" rx="9" fill={on ? REL_STROKE[type] : "transparent"} />
                        <text x={lx - 39 + k * 38} y={ly + 3} textAnchor="middle" fontSize="8.5" fontWeight="700" fill={on ? "white" : REL_STROKE[type]} className="select-none">{REL_LABELS[type]}</text>
                      </g>
                    );
                  })}
                  <g className="cursor-pointer" onClick={e => { e.stopPropagation(); setHovered(null); onRemove(r.idx); }}>
                    <circle cx={lx + 70} cy={ly} r="9" fill="transparent" />
                    <text x={lx + 70} y={ly + 4} textAnchor="middle" fontSize="12" fill="#ef4444" fontWeight="bold">×</text>
                  </g>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </>
  );
}

export default function DatabaseDesigner() {
  const [tables, setTables] = useState<Table[]>([]);
  const [relations, setRelations] = useState<Relation[]>([]);
  const [activeTab, setActiveTab] = useState<MainTab>("tables");
  const [editingTable, setEditingTable] = useState<string | null>(null);
  const [sqlInput, setSqlInput] = useState("");
  const [sqlError, setSqlError] = useState("");
  const [sqlOutput, setSqlOutput] = useState("");
  const [sqlOutputType, setSqlOutputType] = useState<"sql" | "migration" | "model">("sql");
  const [copied, setCopied] = useState(false);
  const [dbStatus, setDbStatus] = useState<"idle" | "running" | "success" | "error">("idle");
  const [dbMessage, setDbMessage] = useState("");
  const [relFrom, setRelFrom] = useState({ table: "", col: "" });
  const [relTo, setRelTo] = useState({ table: "", col: "" });
  const [relType, setRelType] = useState<Relation["type"]>("one-to-many");
  const [autoRelBanner, setAutoRelBanner] = useState<string | null>(null);
  const dragRef = useRef<{ id: string; ox: number; oy: number } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const updateTable = useCallback((id: string, fn: (t: Table) => Table) => {
    setTables(prev => prev.map(t => t.id === id ? fn(t) : t));
  }, []);

  // Auto-detect relations
  useEffect(() => {
    const detected = autoDetectRelations(tables, relations);
    if (detected.length > 0) {
      setRelations(prev => [...prev, ...detected]);
      setAutoRelBanner(`Auto-linked: ${detected.map(r => `${r.from}.${r.fromCol} → ${r.to}.${r.toCol}`).join(", ")}`);
      setTimeout(() => setAutoRelBanner(null), 4000);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tables]);

  // Drag handling
  const onMouseDown = (id: string, e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("input, select, button")) return;
    const t = tables.find(x => x.id === id);
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!t || !rect) return;
    dragRef.current = { id, ox: e.clientX - rect.left + canvasRef.current!.scrollLeft - t.x, oy: e.clientY - rect.top + canvasRef.current!.scrollTop - t.y };
    setEditingTable(id);
  };
  useEffect(() => {
    const onMove = (e: MouseEvent) => { if (!dragRef.current) return; const el = canvasRef.current; if (!el) return; const rect = el.getBoundingClientRect(); const { id, ox, oy } = dragRef.current; setDragging(true); updateTable(id, t => ({ ...t, x: Math.max(0, e.clientX - rect.left + el.scrollLeft - ox), y: Math.max(0, e.clientY - rect.top + el.scrollTop - oy) })); };
    const onUp = () => { dragRef.current = null; setDragging(false); };
    window.addEventListener("mousemove", onMove); window.addEventListener("mouseup", onUp);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
  }, [updateTable]);

  const addNewTable = () => {
    const t: Table = { id: makeId(), name: "new_table", x: 60 + tables.length * 30, y: 60 + tables.length * 30, columns: [{ ...newCol("id", "bigint"), isPrimary: true }, newCol("created_at", "timestamp"), newCol("updated_at", "timestamp")] };
    setTables(prev => [...prev, t]);
    setEditingTable(t.id);
    setActiveTab("add-table");
  };

  const removeTable = (id: string) => {
    const name = tables.find(t => t.id === id)?.name;
    setTables(prev => prev.filter(t => t.id !== id));
    setRelations(prev => prev.filter(r => r.from !== name && r.to !== name));
    if (editingTable === id) setEditingTable(null);
  };

  const importSql = () => {
    if (!sqlInput.trim()) { setSqlError("Paste or upload SQL first"); return; }
    try {
      const { tables: parsed, relations: parsedRels } = parseSql(sqlInput);
      if (parsed.length === 0) { setSqlError("No CREATE TABLE statements found"); return; }
      setTables(prev => [...prev, ...parsed]);
      setRelations(prev => [...prev, ...parsedRels]);
      setSqlError(""); setSqlInput("");
      if (parsed.length > 0) setEditingTable(parsed[0].id);
      setActiveTab("tables");
    } catch { setSqlError("Failed to parse SQL"); }
  };

  const syncToDatabase = async () => {
    setDbStatus("running"); setDbMessage("");
    try {
      const res = await fetch("/api/dev/database/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sql: generateSql(tables, relations), tables: tables.map(t => t.name) }) });
      if (res.ok) { setDbStatus("success"); setDbMessage((await res.json()).message || `${tables.length} table(s) synced`); }
      else { setDbStatus("error"); setDbMessage((await res.json().catch(() => ({}))).message || "Failed"); }
    } catch { setDbStatus("error"); setDbMessage("Cannot reach API server on port 4000"); }
    setTimeout(() => setDbStatus("idle"), 5000);
  };

  const copyText = (text: string) => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const editTable = tables.find(t => t.id === editingTable);

  return (
    <div className="flex h-screen flex-col bg-white">
      {/* header */}
      <header className="flex items-center justify-between border-b border-slate-200 px-4 py-2">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2"><Logo className="h-7 w-7" /><span className="font-bold text-slate-900">__APP_NAME__</span></Link>
          <span className="text-xs text-slate-400">/</span>
          <span className="text-sm font-medium text-slate-700">Database Designer</span>
        </div>
        <div className="flex items-center gap-3">
          {tables.length > 0 && (
            <button onClick={syncToDatabase} disabled={dbStatus === "running"} className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium shadow-sm ${dbStatus === "success" ? "border-emerald-300 bg-emerald-50 text-emerald-700" : dbStatus === "error" ? "border-red-300 bg-red-50 text-red-700" : dbStatus === "running" ? "border-slate-200 bg-slate-100 text-slate-400" : "border-slate-900 bg-slate-900 text-white hover:bg-slate-800"}`}>
              {dbStatus === "running" ? "Syncing..." : dbStatus === "success" ? "Synced!" : dbStatus === "error" ? "Failed" : "Sync to DB"}
            </button>
          )}
          <Link to="/guide" className="text-sm text-slate-500 hover:text-slate-900">Docs</Link>
        </div>
      </header>

      {/* tabs */}
      <div className="flex border-b border-slate-200">
        {([
          { key: "tables" as MainTab, label: "Tables", icon: <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path d="M3 10h18M3 6h18M3 14h18M3 18h18" strokeLinecap="round" /></svg> },
          { key: "add-table" as MainTab, label: "Add Table", icon: <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M12 5v14m-7-7h14" strokeLinecap="round" /></svg> },
          { key: "sql-editor" as MainTab, label: "SQL Editor", icon: <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M8.5 7 4 12l4.5 5M15.5 7 20 12l-4.5 5" strokeLinecap="round" strokeLinejoin="round" /></svg> },
          { key: "erd" as MainTab, label: "ERD", icon: <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><ellipse cx="12" cy="6" rx="8" ry="3" /><path d="M4 6v6c0 1.66 3.58 3 8 3s8-1.34 8-3V6" /><path d="M4 12v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6" /></svg> },
        ]).map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={`flex items-center gap-2 px-5 py-3 text-sm font-medium transition-colors ${activeTab === tab.key ? "border-b-2 border-slate-900 text-slate-900" : "text-slate-400 hover:text-slate-600"}`}>
            {tab.icon} {tab.label}
            {tab.key === "tables" && tables.length > 0 && <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">{tables.length}</span>}
          </button>
        ))}
      </div>

      {/* tab content */}
      <div className="flex-1" style={{ overflow: "hidden" }}>

        {/* ==================== TABLES TAB (MySQL-style view) ==================== */}
        {activeTab === "tables" && (
          <div className="h-full overflow-y-auto">
            {tables.length === 0 ? (
              <div className="flex h-full items-center justify-center text-center">
                <div>
                  <svg className="mx-auto h-14 w-14 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1"><path d="M4 7v10c0 1.1.9 2 2 2h12a2 2 0 002-2V7M4 7c0-1.1.9-2 2-2h12a2 2 0 012 2M4 7h16" strokeLinecap="round" /></svg>
                  <p className="mt-3 text-sm font-medium text-slate-500">No tables yet</p>
                  <p className="mt-1 text-xs text-slate-400">Use Add Table or SQL Editor to create tables</p>
                  <div className="mt-4 flex justify-center gap-2">
                    <button onClick={() => { addNewTable(); }} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">Add Table</button>
                    <button onClick={() => setActiveTab("sql-editor")} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Import SQL</button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6">
                {/* database overview bar */}
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <h2 className="text-lg font-bold text-slate-900">Database Tables</h2>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">{tables.length} table{tables.length !== 1 ? "s" : ""}</span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">{relations.length} relation{relations.length !== 1 ? "s" : ""}</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { addNewTable(); }} className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800">+ New Table</button>
                    <button onClick={() => setActiveTab("erd")} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50">View ERD</button>
                  </div>
                </div>

                {/* table list — phpMyAdmin style */}
                <div className="space-y-6">
                  {tables.map(table => {
                    const tableRels = relations.filter(r => r.from === table.name || r.to === table.name);
                    return (
                      <div key={table.id} className="overflow-hidden rounded-xl border border-slate-200">
                        {/* table header */}
                        <div className="flex items-center justify-between bg-slate-50 px-4 py-2.5">
                          <div className="flex items-center gap-3">
                            <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path d="M3 10h18M3 6h18M3 14h18M3 18h18" strokeLinecap="round" /></svg>
                            <span className="font-mono text-sm font-bold text-slate-900">{table.name}</span>
                            <span className="text-xs text-slate-400">{table.columns.length} columns</span>
                            {tableRels.length > 0 && <span className="text-xs text-slate-400">· {tableRels.length} relation{tableRels.length !== 1 ? "s" : ""}</span>}
                          </div>
                          <div className="flex gap-1.5">
                            <button onClick={() => { setEditingTable(table.id); setActiveTab("add-table"); }} className="rounded border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-white">Edit</button>
                            <button onClick={() => removeTable(table.id)} className="rounded border border-red-200 px-2.5 py-1 text-[11px] font-medium text-red-500 hover:bg-red-50">Drop</button>
                          </div>
                        </div>
                        {/* column structure */}
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-slate-200 bg-slate-50/50 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              <th className="px-4 py-2 w-8">#</th>
                              <th className="px-4 py-2">Column</th>
                              <th className="px-4 py-2">Type</th>
                              <th className="px-4 py-2 text-center">Null</th>
                              <th className="px-4 py-2 text-center">Key</th>
                              <th className="px-4 py-2">Default</th>
                              <th className="px-4 py-2">Extra</th>
                            </tr>
                          </thead>
                          <tbody>
                            {table.columns.map((col, ci) => {
                              const colRel = relations.find(r => (r.from === table.name && r.fromCol === col.name) || (r.to === table.name && r.toCol === col.name));
                              return (
                                <tr key={ci} className="border-b border-slate-50 hover:bg-slate-50/50">
                                  <td className="px-4 py-2 text-slate-300">{ci + 1}</td>
                                  <td className="px-4 py-2 font-mono font-medium text-slate-800">{col.name}</td>
                                  <td className="px-4 py-2"><span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-600">{col.type}{col.type === "enum" && col.enumValues ? `(${col.enumValues})` : ""}</span></td>
                                  <td className="px-4 py-2 text-center">{col.nullable ? <span className="text-slate-400">YES</span> : <span className="font-medium text-slate-700">NO</span>}</td>
                                  <td className="px-4 py-2 text-center">
                                    {col.isPrimary && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">PRI</span>}
                                    {col.unique && !col.isPrimary && <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">UNI</span>}
                                    {col.isIndex && !col.isPrimary && !col.unique && <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">MUL</span>}
                                  </td>
                                  <td className="px-4 py-2 font-mono text-slate-500">{col.defaultVal || <span className="text-slate-300">NULL</span>}</td>
                                  <td className="px-4 py-2">
                                    {col.isPrimary && (col.type === "bigint" || col.type === "integer") && <span className="text-slate-400">auto_increment</span>}
                                    {colRel && <span className="ml-1 rounded px-1.5 py-0.5 text-[10px] font-bold" style={{ backgroundColor: REL_STROKE[colRel.type] + "15", color: REL_STROKE[colRel.type] }}>FK → {colRel.from === table.name ? `${colRel.to}.${colRel.toCol}` : `${colRel.from}.${colRel.fromCol}`}</span>}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                        {/* relations summary */}
                        {tableRels.length > 0 && (
                          <div className="border-t border-slate-100 bg-slate-50/30 px-4 py-2">
                            <div className="flex flex-wrap gap-2">
                              {tableRels.map((r, i) => (
                                <span key={i} className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px]" style={{ borderColor: REL_STROKE[r.type] + "40", backgroundColor: REL_STROKE[r.type] + "08", color: REL_STROKE[r.type] }}>
                                  <span className="font-bold">{REL_LABELS[r.type]}</span>
                                  <span className="text-slate-500">{r.from}.{r.fromCol} → {r.to}.{r.toCol}</span>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== ADD TABLE TAB ==================== */}
        {activeTab === "add-table" && (
          <div className="flex h-full">
            {/* table list sidebar */}
            <div className="w-56 shrink-0 overflow-y-auto border-r border-slate-200 bg-slate-50">
              <div className="p-3">
                <button onClick={addNewTable} className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M12 5v14m-7-7h14" strokeLinecap="round" /></svg>
                  New Table
                </button>
              </div>
              <div className="px-2 pb-3">
                {tables.length === 0 && <p className="px-2 text-xs text-slate-400">No tables yet</p>}
                {tables.map(t => (
                  <button key={t.id} onClick={() => setEditingTable(t.id)} className={`mt-1 flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${editingTable === t.id ? "bg-white font-semibold text-slate-900 shadow-sm" : "text-slate-600 hover:bg-white"}`}>
                    <span className="truncate">{t.name}</span>
                    <span className="text-[10px] text-slate-400">{t.columns.length} cols</span>
                  </button>
                ))}
              </div>
            </div>

            {/* column editor */}
            <div className="flex-1 overflow-y-auto">
              {editTable ? (
                <div className="mx-auto max-w-2xl p-6">
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <input className="rounded-lg border border-slate-200 px-3 py-2 text-lg font-bold text-slate-900 outline-none focus:border-slate-400" value={editTable.name} onChange={e => updateTable(editTable.id, t => ({ ...t, name: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "") }))} />
                      <span className="text-sm text-slate-400">{editTable.columns.length} columns</span>
                    </div>
                    <button onClick={() => removeTable(editTable.id)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50">Delete Table</button>
                  </div>

                  <div className="rounded-xl border border-slate-200">
                    {/* header row */}
                    <div className="grid grid-cols-[1fr_120px_auto_auto] gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      <span>Column Name</span><span>Type</span><span>Options</span><span></span>
                    </div>
                    {editTable.columns.map((col, ci) => (
                      <div key={ci} className="grid grid-cols-[1fr_120px_auto_auto] items-start gap-2 border-b border-slate-100 px-4 py-3">
                        <input className="rounded border border-slate-200 px-2 py-1 text-sm text-slate-700 outline-none focus:border-slate-400" value={col.name} placeholder="column_name"
                          onChange={e => updateTable(editTable.id, t => ({ ...t, columns: t.columns.map((c, i) => i === ci ? { ...c, name: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "") } : c) }))} />
                        <select className="rounded border border-slate-200 px-2 py-1 text-sm text-slate-700 outline-none" value={col.type}
                          onChange={e => updateTable(editTable.id, t => ({ ...t, columns: t.columns.map((c, i) => i === ci ? { ...c, type: e.target.value as ColumnType } : c) }))}>
                          {TYPES.map(t => <option key={t}>{t}</option>)}
                        </select>
                        <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
                          {([{ k: "isPrimary" as const, l: "PK" }, { k: "nullable" as const, l: "Null" }, { k: "unique" as const, l: "UQ" }, { k: "isIndex" as const, l: "IDX" }]).map(o => (
                            <label key={o.k} className="flex items-center gap-1 text-[11px] text-slate-500"><input type="checkbox" checked={col[o.k]} onChange={e => updateTable(editTable.id, t => ({ ...t, columns: t.columns.map((c, i) => i === ci ? { ...c, [o.k]: e.target.checked } : c) }))} className="h-3 w-3 rounded border-slate-300" />{o.l}</label>
                          ))}
                        </div>
                        <button onClick={() => updateTable(editTable.id, t => ({ ...t, columns: t.columns.filter((_, i) => i !== ci) }))} className="mt-1 text-slate-400 hover:text-red-500">
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" /></svg>
                        </button>
                        {col.type === "enum" && (
                          <input className="col-span-4 rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 outline-none" placeholder="enum values: active, inactive, pending" value={col.enumValues}
                            onChange={e => updateTable(editTable.id, t => ({ ...t, columns: t.columns.map((c, i) => i === ci ? { ...c, enumValues: e.target.value } : c) }))} />
                        )}
                        {col.defaultVal !== undefined && (
                          <input className="col-span-4 rounded border border-slate-200 px-2 py-1 text-xs text-slate-500 outline-none" placeholder="Default value" value={col.defaultVal}
                            onChange={e => updateTable(editTable.id, t => ({ ...t, columns: t.columns.map((c, i) => i === ci ? { ...c, defaultVal: e.target.value } : c) }))} />
                        )}
                      </div>
                    ))}
                    <button onClick={() => updateTable(editTable.id, t => ({ ...t, columns: [...t.columns, newCol()] }))} className="flex w-full items-center gap-1.5 px-4 py-3 text-sm text-slate-400 hover:bg-slate-50 hover:text-slate-600">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M12 5v14m-7-7h14" strokeLinecap="round" /></svg>
                      Add Column
                    </button>
                  </div>

                  {/* Relations for this table */}
                  <div className="mt-6">
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Relationships</h4>
                    {tables.length >= 2 && (
                      <div className="mb-3 space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="mb-1 block text-[10px] font-semibold text-slate-400">From Column</label>
                            <select className="w-full rounded border border-slate-200 px-2 py-1.5 text-xs outline-none" value={relFrom.col} onChange={e => setRelFrom({ table: editTable.name, col: e.target.value })}>
                              <option value="">Select column...</option>
                              {editTable.columns.map(c => <option key={c.name} value={c.name}>{c.name} ({c.type})</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="mb-1 block text-[10px] font-semibold text-slate-400">Relation Type</label>
                            <select className="w-full rounded border border-slate-200 px-2 py-1.5 text-xs outline-none" value={relType} onChange={e => setRelType(e.target.value as Relation["type"])}>
                              <option value="one-to-one">One to One (1:1)</option>
                              <option value="one-to-many">One to Many (1:N)</option>
                              <option value="many-to-many">Many to Many (N:N)</option>
                            </select>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="mb-1 block text-[10px] font-semibold text-slate-400">References Table</label>
                            <select className="w-full rounded border border-slate-200 px-2 py-1.5 text-xs outline-none" value={relTo.table} onChange={e => { const t = tables.find(tt => tt.name === e.target.value); setRelTo({ table: e.target.value, col: t?.columns.find(c => c.isPrimary)?.name || "" }); }}>
                              <option value="">Select table...</option>
                              {tables.filter(t => t.id !== editTable.id).map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="mb-1 block text-[10px] font-semibold text-slate-400">References Column</label>
                            <select className="w-full rounded border border-slate-200 px-2 py-1.5 text-xs outline-none" value={relTo.col} onChange={e => setRelTo(p => ({ ...p, col: e.target.value }))}>
                              <option value="">Select column...</option>
                              {tables.find(t => t.name === relTo.table)?.columns.map(c => <option key={c.name} value={c.name}>{c.name}{c.isPrimary ? " ★ PK" : ""}</option>)}
                            </select>
                          </div>
                        </div>
                        <button disabled={!relFrom.col || !relTo.table || !relTo.col} onClick={() => { setRelations(prev => [...prev, { from: editTable.name, fromCol: relFrom.col, to: relTo.table, toCol: relTo.col, type: relType }]); setRelFrom({ table: "", col: "" }); setRelTo({ table: "", col: "" }); }} className="w-full rounded-lg bg-slate-900 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400">
                          Add Relationship
                        </button>
                      </div>
                    )}
                    {relations.filter(r => r.from === editTable.name || r.to === editTable.name).length > 0 ? (
                      <div className="space-y-1">
                        {relations.map((r, i) => (r.from === editTable.name || r.to === editTable.name) ? (
                          <div key={i} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs">
                            <div className="flex items-center gap-2">
                              <span className="rounded px-1.5 py-0.5 text-[10px] font-bold" style={{ backgroundColor: REL_STROKE[r.type] + "15", color: REL_STROKE[r.type] }}>{REL_LABELS[r.type]}</span>
                              <span><span className="font-semibold text-slate-700">{r.from}</span><span className="text-slate-400">.{r.fromCol}</span> <span className="text-slate-300">→</span> <span className="font-semibold text-slate-700">{r.to}</span><span className="text-slate-400">.{r.toCol}</span></span>
                            </div>
                            <button onClick={() => setRelations(prev => prev.filter((_, j) => j !== i))} className="text-red-400 hover:text-red-600">Remove</button>
                          </div>
                        ) : null)}
                      </div>
                    ) : <p className="text-xs text-slate-400">No relationships. Name a column <code className="rounded bg-slate-100 px-1">user_id</code> to auto-link.</p>}
                  </div>
                </div>
              ) : (
                <div className="flex h-full items-center justify-center text-center">
                  <div>
                    <svg className="mx-auto h-12 w-12 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1"><path d="M4 7v10c0 1.1.9 2 2 2h12a2 2 0 002-2V7M4 7c0-1.1.9-2 2-2h12a2 2 0 012 2M4 7h16" strokeLinecap="round" /></svg>
                    <p className="mt-3 text-sm text-slate-500">Select a table or create a new one</p>
                    <button onClick={addNewTable} className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">New Table</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== SQL EDITOR TAB ==================== */}
        {activeTab === "sql-editor" && (
          <div className="flex h-full">
            {/* left: input */}
            <div className="flex flex-1 flex-col border-r border-slate-200">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <h3 className="text-sm font-semibold text-slate-700">Input SQL</h3>
                <div className="flex gap-2">
                  <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50">
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    Upload .sql
                    <input type="file" accept=".sql,.txt,.ddl" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) { const r = new FileReader(); r.onload = ev => setSqlInput((ev.target?.result as string) || ""); r.readAsText(f); } e.target.value = ""; }} />
                  </label>
                  <button onClick={importSql} disabled={!sqlInput.trim()} className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400">Import Tables</button>
                </div>
              </div>
              <textarea
                className="flex-1 bg-slate-50 p-4 font-mono text-[13px] leading-relaxed text-slate-700 outline-none"
                style={{ resize: "none" }}
                placeholder={"-- Write or paste CREATE TABLE SQL here\n-- Upload a .sql file, or type manually\n\nCREATE TABLE users (\n  id BIGSERIAL PRIMARY KEY,\n  name VARCHAR(255) NOT NULL,\n  email VARCHAR(255) NOT NULL UNIQUE,\n  role VARCHAR(50) DEFAULT 'user',\n  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n);\n\nCREATE TABLE posts (\n  id BIGSERIAL PRIMARY KEY,\n  user_id BIGINT NOT NULL REFERENCES users(id),\n  title VARCHAR(255) NOT NULL,\n  body TEXT,\n  published BOOLEAN DEFAULT false,\n  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n);"}
                value={sqlInput}
                onChange={e => { setSqlInput(e.target.value); setSqlError(""); }}
              />
              {sqlError && <div className="border-t border-red-100 bg-red-50 px-4 py-2 text-xs text-red-600">{sqlError}</div>}
            </div>

            {/* right: output */}
            <div className="flex flex-1 flex-col">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <div className="flex gap-1">
                  {(["sql", "migration", "model"] as const).map(type => (
                    <button key={type} onClick={() => { setSqlOutputType(type); if (tables.length > 0) { if (type === "sql") setSqlOutput(generateSql(tables, relations)); else if (type === "migration") setSqlOutput(generateMigration(tables, relations)); else if (type === "model" && tables[0]) setSqlOutput(generateModel(tables[0])); } }} className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${sqlOutputType === type ? "bg-slate-900 text-white" : "text-slate-500 hover:bg-slate-100"}`}>
                      {type === "sql" ? "SQL" : type === "migration" ? "Migration" : "Model"}
                    </button>
                  ))}
                </div>
                {sqlOutput && <button onClick={() => copyText(sqlOutput)} className="rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50">{copied ? "Copied!" : "Copy"}</button>}
              </div>
              {tables.length > 0 ? (
                <pre className="flex-1 overflow-auto bg-white p-4 font-mono text-[13px] leading-relaxed text-slate-700">
                  {sqlOutput || (sqlOutputType === "sql" ? generateSql(tables, relations) : sqlOutputType === "migration" ? generateMigration(tables, relations) : tables[0] ? generateModel(tables[0]) : "")}
                </pre>
              ) : (
                <div className="flex flex-1 items-center justify-center text-center">
                  <div>
                    <svg className="mx-auto h-10 w-10 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1"><path d="M8.5 7 4 12l4.5 5M15.5 7 20 12l-4.5 5M13.5 4.5l-3 15" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    <p className="mt-3 text-sm text-slate-400">Add tables first, then view generated output here</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== ERD TAB ==================== */}
        {activeTab === "erd" && (
          <div ref={canvasRef} className="relative h-full overflow-auto bg-[#fafbfc]" style={{ backgroundImage: "radial-gradient(circle, #e2e8f0 1px, transparent 1px)", backgroundSize: "24px 24px" }} onClick={e => { if (e.target === e.currentTarget) setEditingTable(null); }}>
            {/* toolbar */}
            {tables.length > 0 && (
              <div className="absolute left-4 top-4 z-10 flex gap-2">
                <button onClick={() => { setSqlOutput(generateSql(tables, relations)); setSqlOutputType("sql"); setActiveTab("sql-editor"); }} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">Export SQL</button>
              </div>
            )}

            {/* legend */}
            {relations.length > 0 && (
              <div className="absolute right-4 bottom-4 z-10 flex items-center gap-4 rounded-lg border border-slate-200 bg-white/95 px-3 py-2 text-[10px] shadow-sm backdrop-blur">
                {([["#6366f1", "1:1"], ["#0ea5e9", "1:N"], ["#a855f7", "N:N"]] as const).map(([c, l]) => (
                  <div key={l} className="flex items-center gap-1.5">
                    <span className="inline-block h-[3px] w-4 rounded-full" style={{ backgroundColor: c }} />
                    <span className="font-bold" style={{ color: c }}>{l}</span>
                  </div>
                ))}
              </div>
            )}

            {/* banners */}
            {autoRelBanner && (
              <div className="absolute left-1/2 top-4 z-20 -translate-x-1/2 whitespace-nowrap rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-700 shadow-sm">{autoRelBanner}</div>
            )}
            {dbStatus !== "idle" && dbMessage && (
              <div className={`absolute left-1/2 bottom-4 z-20 -translate-x-1/2 rounded-lg border px-4 py-2 text-xs shadow-sm ${dbStatus === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-red-200 bg-red-50 text-red-700"}`}>{dbMessage}</div>
            )}

            {/* empty state */}
            {tables.length === 0 && (
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <svg className="mx-auto h-14 w-14 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1"><ellipse cx="12" cy="6" rx="8" ry="3" /><path d="M4 6v6c0 1.66 3.58 3 8 3s8-1.34 8-3V6" /><path d="M4 12v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6" /></svg>
                  <p className="mt-3 text-sm font-medium text-slate-500">Your ERD will appear here</p>
                  <p className="mt-1 text-xs text-slate-400">Use the Add Table tab or SQL Editor to create tables</p>
                </div>
              </div>
            )}

            {/* table cards — explicit pixel heights to match line math */}
            {tables.map(table => (
              <div key={table.id} className={`absolute select-none rounded-xl border bg-white shadow-md ${editingTable === table.id ? "border-slate-400 ring-2 ring-slate-200" : "border-slate-200"}`} style={{ left: table.x, top: table.y, width: CARD_W, zIndex: editingTable === table.id ? 10 : 2 }} onMouseDown={e => onMouseDown(table.id, e)}>
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-800 px-3 rounded-t-xl cursor-move" style={{ height: HDR }}>
                  <span className="text-xs font-bold text-white tracking-wide">{table.name}</span>
                  <button onClick={() => removeTable(table.id)} className="text-slate-400 hover:text-red-300"><svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" /></svg></button>
                </div>
                {table.columns.map((col, ci) => {
                  const colRel = relations.find(r => (r.from === table.name && r.fromCol === col.name) || (r.to === table.name && r.toCol === col.name));
                  return (
                    <div key={ci} className={`flex items-center gap-1.5 px-3 text-xs ${ci > 0 ? "border-t border-slate-100" : ""}`} style={{ height: ROW }}>
                      {col.isPrimary ? <svg className="h-3 w-3 shrink-0 text-amber-500" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2l2.5 5.5L18 8.5l-4 4 1 5.5L10 15.5 4.5 18l1-5.5-4-4 5.5-1z" /></svg> : <span className="w-3 shrink-0" />}
                      <span className={`flex-1 truncate font-medium ${colRel ? "text-slate-900" : "text-slate-600"}`}>{col.name || "..."}</span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono text-slate-400">{col.type}</span>
                      {colRel && <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: REL_STROKE[colRel.type] }} />}
                    </div>
                  );
                })}
                <button onClick={() => { setEditingTable(table.id); setActiveTab("add-table"); }} className="flex w-full items-center justify-center border-t border-slate-100 text-[10px] text-slate-400 hover:bg-slate-50 hover:text-slate-600 rounded-b-xl" style={{ height: 28 }}>
                  Edit
                </button>
              </div>
            ))}

            {relations.length > 0 && (
              <RelationLines tables={tables} relations={relations} dragging={dragging} activeTable={editTable?.name ?? null} onRemove={idx => setRelations(prev => prev.filter((_, j) => j !== idx))} onChangeType={(idx, type) => setRelations(prev => prev.map((r, j) => j === idx ? { ...r, type } : r))} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
