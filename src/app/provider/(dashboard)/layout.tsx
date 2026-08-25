import {
  LayoutGrid,
  Briefcase,
  Wallet,
  Users,
  Star,
  Wrench,
  Clock,
  ShieldCheck,
  Settings,
} from "lucide-react";
import { DashboardShell, type NavItem } from "@/components/layout/dashboard-shell";
import { requireRole } from "@/lib/rbac";

const navItems: NavItem[] = [
  { label: "Overview", href: "/provider", icon: <LayoutGrid size={17} /> },
  { label: "Jobs", href: "/provider/jobs", icon: <Briefcase size={17} /> },
  { label: "Availability", href: "/provider/availability", icon: <Clock size={17} /> },
  { label: "Earnings", href: "/provider/earnings", icon: <Wallet size={17} /> },
  { label: "Customers", href: "/provider/customers", icon: <Users size={17} /> },
  { label: "Reviews", href: "/provider/reviews", icon: <Star size={17} /> },
  { label: "Services & pricing", href: "/provider/services", icon: <Wrench size={17} /> },
  { label: "KYC verification", href: "/provider/kyc", icon: <ShieldCheck size={17} /> },
  { label: "Settings", href: "/provider/settings", icon: <Settings size={17} /> },
];

export default async function ProviderLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole("PROVIDER");

  return (
    <DashboardShell
      navItems={navItems}
      portalLabel="Provider"
      userName={session.user.name ?? "Provider"}
      userAvatar={session.user.image}
    >
      {children}
    </DashboardShell>
  );
}
