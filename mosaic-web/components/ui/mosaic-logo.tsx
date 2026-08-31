import { cn } from "@/lib/utils";

interface MosaicLogoProps {
  className?: string;
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
}

export function MosaicLogo({
  className,
  showWordmark = true,
  size = "md",
}: MosaicLogoProps) {
  const iconSize = size === "sm" ? 20 : size === "md" ? 24 : 32;
  const textClass =
    size === "sm" ? "text-sm" : size === "md" ? "text-base" : "text-xl";

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <MosaicIcon size={iconSize} />
      {showWordmark && (
        <span
          className={cn(
            "font-semibold tracking-tight select-none",
            textClass
          )}
        >
          mos<span style={{ color: "var(--mosaic-teal)" }}>AI</span>c
        </span>
      )}
    </div>
  );
}

export function MosaicIcon({
  size = 24,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Top-left tile — teal */}
      <rect x="1" y="1" width="9" height="9" rx="2" fill="var(--mosaic-teal)" />
      {/* Top-right tile — violet, offset */}
      <rect
        x="12"
        y="3"
        width="7"
        height="7"
        rx="1.5"
        fill="var(--mosaic-violet)"
        opacity="0.75"
      />
      {/* Bottom-left tile — violet */}
      <rect
        x="3"
        y="12"
        width="7"
        height="7"
        rx="1.5"
        fill="var(--mosaic-violet)"
        opacity="0.75"
      />
      {/* Bottom-right tile — teal */}
      <rect x="12" y="12" width="9" height="9" rx="2" fill="var(--mosaic-teal)" />
      {/* Center connector — amber */}
      <rect
        x="9.5"
        y="9.5"
        width="3"
        height="3"
        rx="0.75"
        fill="var(--mosaic-amber)"
      />
    </svg>
  );
}
