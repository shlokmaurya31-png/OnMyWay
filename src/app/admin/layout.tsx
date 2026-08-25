import {
  LayoutGrid,
  Users,
  Briefcase,
  ShieldCheck,
  LayoutList,
  CalendarCheck,
  Wallet,
  AlertTriangle,
  Percent,
  Settings,
} from "lucide-react";
import { DashboardShell, type NavItem } from "@/components/layout/dashboard-shell";
import { requireRole } from "@/lib/rbac";

const navItems: NavItem[] = [
  { label: "Command center", href: "/admin", icon: <LayoutGrid size={17} /> },
  { label: "Customers", href: "/admin/customers", icon: <Users size={17} /> },
  { label: "Providers", href: "/admin/providers", icon: <Briefcase size={17} /> },
  { label: "KYC review", href: "/admin/kyc", icon: <ShieldCheck size={17} /> },
  { label: "Categories", href: "/admin/categories", icon: <LayoutList size={17} /> },
  { label: "Bookings", href: "/admin/bookings", icon: <CalendarCheck size={17} /> },
  { label: "Payments", href: "/admin/payments", icon: <Wallet size={17} /> },
  { label: "Disputes", href: "/admin/disputes", icon: <AlertTriangle size={17} /> },
  { label: "Commission", href: "/admin/commission", icon: <Percent size={17} /> },
  { label: "Settings", href: "/admin/settings", icon: <Settings size={17} /> },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole("ADMIN");

  return (
    <DashboardShell
      navItems={navItems}
      portalLabel="Admin"
      userName={session.user.name ?? "Admin"}
      userAvatar={session.user.image}
    >
      {children}
    </DashboardShell>
  );
}
