"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Breadcrumb, BreadcrumbItem } from "@/components/ui/breadcrumb";
import { FullPageLoader } from "@/components/ui/loader";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import {
  Sidebar,
  SidebarBody,
  SidebarLink,
} from "@/components/ui/sidebar";
import { getInitials } from "@/lib/utils";
import { Icon } from "@iconify/react";
import { Building2 } from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/dashboard", solarIcon: "solar:chart-square-bold-duotone" },
  { label: "Properties", href: "/properties", solarIcon: "solar:home-angle-bold-duotone" },
  { label: "Tenants", href: "/tenants", solarIcon: "solar:users-group-rounded-bold-duotone" },
  { label: "Payments", href: "/payments", solarIcon: "solar:wallet-money-bold-duotone" },
  { label: "Maintenance", href: "/maintenance", solarIcon: "solar:sledgehammer-bold-duotone" },
  { label: "Settings", href: "/settings", solarIcon: "solar:settings-bold-duotone" },
];

function getBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const segments = pathname.split("/").filter(Boolean);
  const crumbs: BreadcrumbItem[] = [];

  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i];
    const href = "/" + segments.slice(0, i + 1).join("/");
    const isLast = i === segments.length - 1;

    if (segment.match(/^[0-9a-f-]{36}$/i)) {
      crumbs.push({ label: "Details" });
      continue;
    }

    const label =
      segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " ");

    crumbs.push({
      label,
      href: isLast ? undefined : href,
    });
  }

  return crumbs;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading, isAuthenticated, checkAuth, logout } =
    useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
    if (!isLoading && isAuthenticated && user?.role === "TENANT") {
      router.push("/tenant/dashboard");
    }
  }, [isLoading, isAuthenticated, user, router]);

  if (isLoading) return <FullPageLoader text="Loading dashboard" />;
  if (!isAuthenticated) return null;

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const breadcrumbs = getBreadcrumbs(pathname);
  const currentPage = navItems.find((item) => pathname.startsWith(item.href));

  const sidebarLinks = navItems.map((item) => ({
    label: item.label,
    href: item.href,
    icon: (
      <Icon icon={item.solarIcon} className="h-[18px] w-[18px] shrink-0" />
    ),
  }));

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* ─── Sidebar using library component ─── */}
      <Sidebar>
        <SidebarBody className="justify-between gap-6 border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
          {/* Logo */}
          <div className="flex flex-1 flex-col overflow-y-auto overflow-x-hidden">
            <Link
              href="/dashboard"
              className="relative z-20 flex items-center gap-2.5 py-2"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary">
                <Building2 className="h-4 w-4 text-primary-foreground" />
              </div>
            </Link>

            {/* Navigation */}
            <div className="mt-6 flex flex-col gap-1">
              {sidebarLinks.map((link) => {
                const isActive =
                  link.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(link.href);
                return (
                  <SidebarLink
                    key={link.href}
                    link={link}
                    active={isActive}
                  />
                );
              })}
            </div>
          </div>

          {/* Bottom section */}
          <div className="space-y-1 border-t border-sidebar-border/50 pt-3">
            {/* User */}
            {user && (
              <div className="flex items-center gap-2.5 rounded-lg px-3 py-2">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/80 to-emerald-600/80 text-[10px] font-semibold text-white shadow-sm">
                  {getInitials(user.name)}
                </div>
              </div>
            )}

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-sidebar-foreground/40 transition-all duration-200 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
            >
              <Icon icon="solar:logout-2-bold-duotone" className="h-[18px] w-[18px] shrink-0" />
            </button>
          </div>
        </SidebarBody>
      </Sidebar>

      {/* ─── Main Content ─── */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-border/40 bg-card/80 px-4 backdrop-blur-xl lg:px-6">
          <div className="flex items-center gap-4">
            {/* Breadcrumbs on desktop */}
            <div className="hidden lg:block">
              <Breadcrumb items={breadcrumbs} />
            </div>

            {/* Page title on mobile */}
            <h2 className="text-base font-semibold lg:hidden">
              {currentPage?.label || "Dashboard"}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              className="relative h-9 w-9 text-muted-foreground"
            >
              <Icon icon="solar:bell-bing-bold-duotone" className="h-[18px] w-[18px]" />
            </Button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-7xl p-4 lg:p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
