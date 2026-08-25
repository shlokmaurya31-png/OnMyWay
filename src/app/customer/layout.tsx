import { LayoutGrid, CalendarCheck, Repeat, MapPin, Wallet, Star, LifeBuoy, Settings } from "lucide-react";
import { DashboardShell, type NavItem } from "@/components/layout/dashboard-shell";
import { requireRole } from "@/lib/rbac";

const navItems: NavItem[] = [
  { label: "Overview", href: "/customer", icon: <LayoutGrid size={17} /> },
  { label: "Bookings", href: "/customer/bookings", icon: <CalendarCheck size={17} /> },
  { label: "Active services", href: "/customer/subscriptions", icon: <Repeat size={17} /> },
  { label: "Addresses", href: "/customer/addresses", icon: <MapPin size={17} /> },
  { label: "Payments", href: "/customer/payments", icon: <Wallet size={17} /> },
  { label: "Reviews", href: "/customer/reviews", icon: <Star size={17} /> },
  { label: "Support", href: "/customer/support", icon: <LifeBuoy size={17} /> },
  { label: "Settings", href: "/customer/settings", icon: <Settings size={17} /> },
];

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole("CUSTOMER");

  return (
    <DashboardShell
      navItems={navItems}
      portalLabel="Customer"
      userName={session.user.name ?? "Customer"}
      userAvatar={session.user.image}
    >
      {children}
    </DashboardShell>
  );
}
