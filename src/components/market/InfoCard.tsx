import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";

export function InfoCard({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="p-5">
      <div className="mb-2 flex items-center gap-2.5">
        <span className="rounded-md bg-marine/10 p-1.5 text-marine">
          <Icon className="h-4 w-4" />
        </span>
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
      </div>
      <div className="text-sm leading-relaxed text-ink-muted">{children}</div>
    </Card>
  );
}
