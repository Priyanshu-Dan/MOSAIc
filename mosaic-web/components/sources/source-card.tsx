import { FileText, File, ImageIcon, Sheet, Code, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface SourceCardProps {
  filename: string;
  documentId: string;
  chunksCount?: number;
  uploadedAt?: string;
  className?: string;
}

function getFileVisual(filename: string) {
  const ext = (filename.split(".").pop() ?? "").toLowerCase();
  switch (ext) {
    case "pdf":   return { icon: FileText, color: "text-red-400" };
    case "png":
    case "jpg":
    case "jpeg":  return { icon: ImageIcon, color: "text-blue-400" };
    case "csv":   return { icon: Sheet, color: "text-emerald-400" };
    case "md":    return { icon: Code, color: "var(--mosaic-violet)" };
    default:      return { icon: File, color: "text-muted-foreground" };
  }
}

export function SourceCard({
  filename,
  documentId,
  chunksCount,
  uploadedAt,
  className,
}: SourceCardProps) {
  const { icon: Icon, color } = getFileVisual(filename);
  const ext = (filename.split(".").pop() ?? "FILE").toUpperCase();

  return (
    <div
      className={cn(
        "group flex flex-col gap-3 rounded-lg border border-border bg-card p-4",
        "hover:border-[color:var(--mosaic-teal)]/35 hover:shadow-sm transition-all duration-200",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md bg-muted">
          <Icon className={cn("size-4", color)} style={typeof color === 'string' && color.startsWith('var') ? { color } : {}} />
        </div>
        <Badge variant="default" className="font-mono text-[10px]">
          {ext}
        </Badge>
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground" title={filename}>
          {filename}
        </p>
        <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
          {documentId.slice(0, 8)}…
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-border pt-2">
        {chunksCount !== undefined && (
          <span className="text-xs text-muted-foreground">{chunksCount} chunks</span>
        )}
        {uploadedAt && (
          <span className="text-xs text-muted-foreground">{uploadedAt}</span>
        )}
      </div>
    </div>
  );
}
