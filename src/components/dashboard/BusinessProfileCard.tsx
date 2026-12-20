import { Building2, Layers, Package, Users, Wallet, MapPin } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { OnboardingProfileFields } from "@/lib/onboarding/types";

interface ProfileFieldRow {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}

function fieldRows(profile: OnboardingProfileFields): ProfileFieldRow[] {
  return [
    { icon: Building2, label: "Company", value: profile.company_name ?? "—" },
    { icon: Layers, label: "Industry", value: profile.industry ?? "—" },
    { icon: Package, label: "Products", value: profile.products_or_services ?? "—" },
    { icon: Users, label: "Employees", value: profile.company_size_employees ?? "—" },
    { icon: Wallet, label: "Revenue", value: profile.annual_revenue_range ?? "—" },
    {
      icon: MapPin,
      label: "Current market",
      value: profile.current_markets_served && profile.current_markets_served.length > 0 ? profile.current_markets_served.join(", ") : "—",
    },
  ];
}

export function BusinessProfileCard({ profile }: { profile: OnboardingProfileFields }) {
  return (
    <Card className="p-6">
      <h2 className="mb-4 text-sm font-semibold tracking-wide text-ink-muted uppercase">Business Profile</h2>
      <dl className="grid gap-4 sm:grid-cols-2">
        {fieldRows(profile).map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-start gap-3">
            <span className="mt-0.5 rounded-md bg-marine/10 p-1.5 text-marine">
              <Icon className="h-4 w-4" />
            </span>
            <div>
              <dt className="text-xs font-medium tracking-wide text-ink-muted uppercase">{label}</dt>
              <dd className="text-sm font-medium text-ink">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </Card>
  );
}
