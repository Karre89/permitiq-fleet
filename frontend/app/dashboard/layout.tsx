"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Truck,
  LayoutDashboard,
  Building2,
  FileText,
  Bell,
  User,
  LogOut,
  Settings,
  ChevronDown,
  Calculator,
  CreditCard,
  Clock,
  CalendarClock,
  X,
  Menu,
  Users,
  ShieldCheck,
  Bot,
} from "lucide-react";
import { cn } from "@/lib/utils";

const topNav = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Company", href: "/dashboard/company", icon: Building2 },
];

const fleetDropdown = [
  { name: "Trucks", href: "/dashboard/trucks", icon: Truck },
  { name: "Drivers", href: "/dashboard/drivers", icon: Users },
];

const complianceDropdown = [
  { name: "Filings", href: "/dashboard/filings", icon: FileText },
  { name: "Agent", href: "/dashboard/agent", icon: Bot },
  { name: "Compliance", href: "/dashboard/compliance", icon: ShieldCheck },
  { name: "Deadlines", href: "/dashboard/deadlines", icon: CalendarClock },
];

const rightNav = [
  { name: "Calculators", href: "/dashboard/calculators", icon: Calculator },
  { name: "Alerts", href: "/dashboard/alerts", icon: Bell },
  { name: "Billing", href: "/dashboard/billing", icon: CreditCard },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const [trialBannerDismissed, setTrialBannerDismissed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Close the phone menu whenever the route changes.
  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);
  const [subscriptionStatus, setSubscriptionStatus] = useState<string | null>(null);

  // Fetch real unread alert count
  useEffect(() => {
    if (!user?.company_id) return;
    const fetchAlertCount = async () => {
      const { count } = await supabase
        .from("alerts")
        .select("*", { count: "exact", head: true })
        .eq("company_id", user.company_id)
        .eq("is_read", false);
      setUnreadAlerts(count || 0);
    };
    fetchAlertCount();
    // Refresh every 60 seconds
    const interval = setInterval(fetchAlertCount, 60000);
    return () => clearInterval(interval);
  }, [user?.company_id]);

  // Fetch company subscription status
  useEffect(() => {
    if (!user?.company_id) return;
    const fetchSubscription = async () => {
      const { data } = await supabase
        .from("companies")
        .select("subscription_status")
        .eq("id", user.company_id)
        .single();
      setSubscriptionStatus(data?.subscription_status || null);
    };
    fetchSubscription();
  }, [user?.company_id]);

  // Calculate trial days remaining
  const trialDaysRemaining = user?.created_at
    ? Math.max(0, 14 - Math.floor((Date.now() - new Date(user.created_at).getTime()) / (1000 * 60 * 60 * 24)))
    : null;

  const showTrialBanner = !trialBannerDismissed
    && trialDaysRemaining !== null
    && trialDaysRemaining <= 7
    && subscriptionStatus !== "active";

  const getInitials = (name: string | undefined) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === href;
    }
    return pathname?.startsWith(href);
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50">
        {/* Navigation */}
        <nav className="bg-night-base border-b border-night-line sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center gap-8">
                {/* Logo */}
                <Link href="/dashboard" className="flex items-center gap-2 group">
                  <div className="p-1.5 bg-brand rounded-md">
                    <Truck className="h-4 w-4 text-night-base" />
                  </div>
                  <span className="text-lg font-bold text-night-ink tracking-tight font-display">
                    Permit<span className="text-brand">IQ</span>
                  </span>
                </Link>

                {/* Navigation Links */}
                <div className="hidden lg:flex items-center gap-1">
                  {/* Dashboard & Company */}
                  {topNav.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <Link key={item.name} href={item.href}>
                        <Button
                          variant="ghost"
                          className={cn(
                            "gap-2 transition-all duration-200",
                            active
                              ? "bg-night-panel text-brand hover:bg-night-panel hover:text-brand"
                              : "text-night-mute hover:text-night-ink hover:bg-night-panel"
                          )}
                        >
                          <Icon className="h-4 w-4" />
                          {item.name}
                        </Button>
                      </Link>
                    );
                  })}

                  {/* Fleet Dropdown */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        className={cn(
                          "gap-1.5 transition-all duration-200",
                          fleetDropdown.some((i) => isActive(i.href))
                            ? "bg-night-panel text-brand hover:bg-night-panel hover:text-brand"
                            : "text-night-mute hover:text-night-ink hover:bg-night-panel"
                        )}
                      >
                        <Truck className="h-4 w-4" />
                        Fleet
                        <ChevronDown className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-44">
                      {fleetDropdown.map((item) => {
                        const Icon = item.icon;
                        return (
                          <DropdownMenuItem key={item.name} asChild>
                            <Link href={item.href} className="cursor-pointer">
                              <Icon className="mr-2 h-4 w-4" />
                              {item.name}
                            </Link>
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* Compliance Dropdown */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        className={cn(
                          "gap-1.5 transition-all duration-200",
                          complianceDropdown.some((i) => isActive(i.href))
                            ? "bg-night-panel text-brand hover:bg-night-panel hover:text-brand"
                            : "text-night-mute hover:text-night-ink hover:bg-night-panel"
                        )}
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Compliance
                        <ChevronDown className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-44">
                      {complianceDropdown.map((item) => {
                        const Icon = item.icon;
                        return (
                          <DropdownMenuItem key={item.name} asChild>
                            <Link href={item.href} className="cursor-pointer">
                              <Icon className="mr-2 h-4 w-4" />
                              {item.name}
                            </Link>
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* Calculators, Alerts, Billing */}
                  {rightNav.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <Link key={item.name} href={item.href}>
                        <Button
                          variant="ghost"
                          className={cn(
                            "gap-2 transition-all duration-200",
                            active
                              ? "bg-night-panel text-brand hover:bg-night-panel hover:text-brand"
                              : "text-night-mute hover:text-night-ink hover:bg-night-panel"
                          )}
                        >
                          <Icon className="h-4 w-4" />
                          {item.name}
                          {item.name === "Alerts" && unreadAlerts > 0 && (
                            <Badge
                              variant="destructive"
                              className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
                            >
                              {unreadAlerts > 99 ? "99+" : unreadAlerts}
                            </Badge>
                          )}
                        </Button>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* User Menu */}
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden text-night-mute hover:text-night-ink hover:bg-night-panel"
                  onClick={() => setMobileNavOpen((o) => !o)}
                  aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
                  aria-expanded={mobileNavOpen}
                >
                  {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="gap-2 text-night-ink hover:bg-night-panel hover:text-night-ink transition-all duration-200"
                    >
                      <Avatar className="h-8 w-8 border-2 border-brand">
                        <AvatarFallback className="bg-night-panel text-brand text-sm font-semibold">
                          {getInitials(user?.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="hidden sm:flex flex-col items-start">
                        <span className="text-sm font-medium text-night-ink">
                          {user?.full_name || "User"}
                        </span>
                        <span className="text-xs text-night-mute">
                          {user?.role || "Admin"}
                        </span>
                      </div>
                      <ChevronDown className="h-4 w-4 text-night-mute" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">
                          {user?.full_name}
                        </p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {user?.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/profile" className="cursor-pointer">
                        <User className="mr-2 h-4 w-4" />
                        Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/settings" className="cursor-pointer">
                        <Settings className="mr-2 h-4 w-4" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={logout}
                      className="text-red-600 focus:text-red-700 cursor-pointer"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
          {mobileNavOpen && (
            <div className="lg:hidden border-t border-night-line bg-night-base">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 grid grid-cols-2 gap-1">
                {[...topNav, ...fleetDropdown, ...complianceDropdown, ...rightNav].map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-2 rounded-md px-3 py-2.5 text-sm",
                        active
                          ? "bg-night-panel text-brand"
                          : "text-night-mute hover:text-night-ink hover:bg-night-panel"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.name}
                      {item.name === "Alerts" && unreadAlerts > 0 && (
                        <span className="ml-auto rounded-full bg-red-600 px-1.5 text-xs text-white">
                          {unreadAlerts > 99 ? "99+" : unreadAlerts}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </nav>

        {/* Trial Expiration Banner */}
        {showTrialBanner && (
          <div className="bg-brand text-night-base">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Clock className="h-4 w-4" />
                {trialDaysRemaining === 0
                  ? "Your free trial has expired. Upgrade now to keep your data."
                  : `Your free trial expires in ${trialDaysRemaining} day${trialDaysRemaining !== 1 ? "s" : ""}. Upgrade to keep all your data and features.`}
              </div>
              <div className="flex items-center gap-2">
                <Link href="/dashboard/billing">
                  <Button size="sm" variant="secondary" className="h-7 text-xs font-semibold">
                    Upgrade Now
                  </Button>
                </Link>
                <button
                  onClick={() => setTrialBannerDismissed(true)}
                  className="p-1 hover:bg-black/10 rounded transition-colors"
                  aria-label="Dismiss"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Page Content */}
        <main className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>
    </ProtectedRoute>
  );
}