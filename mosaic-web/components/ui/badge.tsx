import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-border bg-muted text-muted-foreground",
        teal:
          "border-[color:var(--mosaic-teal)]/30 bg-[color:var(--mosaic-teal-subtle)] text-[color:var(--mosaic-teal)]",
        violet:
          "border-[color:var(--mosaic-violet)]/30 bg-[color:var(--mosaic-violet-subtle)] text-[color:var(--mosaic-violet)]",
        amber:
          "border-[color:var(--mosaic-amber)]/30 bg-[color:var(--mosaic-amber-subtle)] text-[color:var(--mosaic-amber)]",
        destructive:
          "border-destructive/30 bg-destructive/10 text-destructive",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
