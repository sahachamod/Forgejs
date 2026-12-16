import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface FileItem {
  id: string;
  name: string;
  size?: string;
  type?: string;
  icon?: ReactNode;
  onRemove?: () => void;
}

export interface FileListProps {
  files: FileItem[];
  className?: string;
}

function defaultIcon(type?: string) {
  const color = type?.startsWith("image") ? "text-blue-500" : type?.includes("pdf") ? "text-red-500" : "text-slate-400";
  return (
    <svg className={cn("h-5 w-5", color)} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    </svg>
  );
}

export function FileList({ files, className }: FileListProps) {
  return (
    <ul className={cn("space-y-2", className)}>
      {files.map((file) => (
        <li key={file.id} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2">
          {file.icon ?? defaultIcon(file.type)}
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-medium text-slate-700">{file.name}</p>
            {file.size && <p className="text-xs text-slate-400">{file.size}</p>}
          </div>
          {file.onRemove && (
            <button type="button" onClick={file.onRemove} className="text-slate-400 hover:text-slate-600" aria-label="Remove">✕</button>
          )}
        </li>
      ))}
    </ul>
  );
}
