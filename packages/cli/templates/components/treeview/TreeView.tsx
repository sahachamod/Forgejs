import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface TreeNode {
  id: string;
  label: ReactNode;
  children?: TreeNode[];
}

export interface TreeViewProps {
  nodes: TreeNode[];
  className?: string;
}

function TreeItem({ node, level }: { node: TreeNode; level: number }) {
  const [open, setOpen] = useState(false);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <li>
      <button
        type="button"
        onClick={() => hasChildren && setOpen((v) => !v)}
        className={cn(
          "flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-left text-sm hover:bg-slate-50",
          hasChildren ? "cursor-pointer" : "cursor-default"
        )}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
      >
        {hasChildren ? (
          <svg
            className={cn("h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform", open && "rotate-90")}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        ) : (
          <span className="w-3.5" />
        )}
        <span className="text-slate-700">{node.label}</span>
      </button>
      {hasChildren && open && (
        <ul>
          {node.children!.map((child) => (
            <TreeItem key={child.id} node={child} level={level + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

export function TreeView({ nodes, className }: TreeViewProps) {
  return (
    <ul className={cn("space-y-0.5", className)}>
      {nodes.map((node) => (
        <TreeItem key={node.id} node={node} level={0} />
      ))}
    </ul>
  );
}
