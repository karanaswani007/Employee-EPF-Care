import {
  ArrowLeftRight,
  BadgeCheck,
  Banknote,
  Briefcase,
  Building2,
  Calculator,
  CircleHelp,
  ClipboardCheck,
  Landmark,
  Receipt,
  ShieldCheck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Users,
  Wallet,
  ArrowLeftRight,
  BadgeCheck,
  Landmark,
  Building2,
  ShieldCheck,
  Receipt,
  Calculator,
  Banknote,
  ClipboardCheck,
  Briefcase,
};

export const ICON_NAMES = Object.keys(ICONS);

export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? CircleHelp;
  return <Icon className={className} strokeWidth={1.75} aria-hidden="true" />;
}
