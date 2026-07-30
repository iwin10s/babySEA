type BadgeVariant = "neutral" | "jade" | "amber" | "terracotta" | "burnt";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "border-l-ink-muted bg-paper text-ink-muted",
  jade: "border-l-jade bg-jade-soft text-jade",
  amber: "border-l-amber bg-amber/10 text-amber-dark",
  terracotta: "border-l-terracotta bg-terracotta-soft text-terracotta",
  burnt: "border-l-burnt bg-burnt-soft text-burnt",
};

export function Badge({
  children,
  variant = "neutral",
  dashed = false,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  dashed?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm border border-l-4 px-2 py-0.5 text-xs font-medium tracking-wide uppercase ${VARIANT_CLASSES[variant]} ${
        dashed ? "border-dashed" : ""
      }`}
    >
      {children}
    </span>
  );
}
