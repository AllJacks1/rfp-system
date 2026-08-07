"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Menu,
  Settings,
  LogOut,
  User,
  Home,
  ChevronRight,
  ChevronDown,
  HandCoins,
  Car,
} from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { TopNavigationProps } from "@/lib/interfaces";
import Notifications from "./Notifications";
import { usePermissions } from "@/hooks/usePermissions";
import { useLogout } from "@/hooks/useLogout";
import { useFullName } from "@/hooks/useFullname";
import { useEmail } from "@/hooks/useEmail";

type PermissionType = "page" | "section" | "subsection" | "action";

type NavItem = {
  label: string;
  href?: string;
  icon?: any;
  badge?: string;
  permission?: {
    type: PermissionType;
    id: string;
  };
  subsections?: NavItem[];
};

/** Map pathname → page title + optional subtitle */
function getPageMeta(pathname: string): { title: string; subtitle?: string } {
  const routes: { match: string | RegExp; title: string; subtitle?: string }[] =
    [
      // Finance
      {
        match: "/home/finance/service-requests/create",
        title: "Create Service Request",
        subtitle: "Submit a new service request",
      },
      {
        match: "/home/finance/service-requests",
        title: "Service Requests",
        subtitle: "Manage and track service requests",
      },
      {
        match: "/home/finance/purchase-requests/create",
        title: "Create Purchase Request",
        subtitle: "Submit a new purchase request",
      },
      {
        match: "/home/finance/purchase-requests",
        title: "Purchase Requests",
        subtitle: "Manage and track purchase requests",
      },
      {
        match: "/home/finance/review-requests",
        title: "Review Requests",
        subtitle: "Approve or reject pending requests",
      },
      {
        match: "/home/finance/service-orders",
        title: "Service Orders",
        subtitle: "Manage service orders",
      },
      {
        match: "/home/finance/purchase-orders",
        title: "Purchase Orders",
        subtitle: "Manage purchase orders",
      },
      {
        match: "/home/finance/review-orders",
        title: "Review Orders",
        subtitle: "Approve or reject pending orders",
      },
      {
        match: "/home/finance/request-for-payment",
        title: "Request for Payment",
        subtitle: "Manage payment requests",
      },
      {
        match: "/home/finance/liquidation",
        title: "Liquidation",
        subtitle: "Manage liquidations",
      },
      {
        match: "/home/finance/settings",
        title: "Finance Settings",
        subtitle:
          "Configure chart of accounts, assets, vendors, and financial data structures",
      },
      {
        match: "/home/finance",
        title: "Finance",
        subtitle: "Finance dashboard",
      },

      // Employee Portal
      {
        match: "/home/employee-portal/requests/service-requests/create",
        title: "Create Service Request",
        subtitle: "Submit a new service request",
      },
      {
        match: "/home/employee-portal/requests/service-requests",
        title: "Service Requests",
        subtitle: "Your service requests",
      },
      {
        match: "/home/employee-portal/requests/purchase-requests/create",
        title: "Create Purchase Request",
        subtitle: "Submit a new purchase request",
      },
      {
        match: "/home/employee-portal/requests/purchase-requests",
        title: "Purchase Requests",
        subtitle: "Your purchase requests",
      },
      {
        match: "/home/employee-portal/requests/request-for-payment",
        title: "Request for Payment",
        subtitle: "Your payment requests",
      },
      {
        match: "/home/employee-portal/requests/liquidation",
        title: "Liquidation",
        subtitle: "Your liquidations",
      },
      {
        match: "/home/employee-portal/tickets/ticket-list",
        title: "Tickets",
        subtitle: "View and manage tickets",
      },
      {
        match: "/home/employee-portal/tickets/create-ticket",
        title: "Create Ticket",
        subtitle: "Submit a new ticket",
      },
      {
        match: "/home/employee-portal/tickets/close-ticket",
        title: "Close Ticket",
        subtitle: "Close an existing ticket",
      },
      {
        match: "/home/employee-portal",
        title: "Employee Portal",
        subtitle: "Employee self-service",
      },

      // Car Booking / JMAVE
      {
        match: "/home/jmave/bookings",
        title: "Bookings",
        subtitle: "Manage car bookings",
      },
      {
        match: "/home/jmave/quick-quotations",
        title: "Quick Quotations",
        subtitle: "Create and manage quotations",
      },
      {
        match: "/home/jmave/internal-breakdowns",
        title: "Internal Breakdowns",
        subtitle: "View internal breakdowns",
      },
      {
        match: "/home/jmave/vra",
        title: "Vehicle Rental Agreements",
        subtitle: "Manage VRAs",
      },
      {
        match: "/home/jmave/settings",
        title: "Car Booking Settings",
        subtitle: "Configure car booking",
      },
      {
        match: "/home/jmave",
        title: "Car Booking",
        subtitle: "Car booking module",
      },

      // Settings & home
      {
        match: "/home/settings",
        title: "Settings",
        subtitle: "Account and system settings",
      },
      {
        match: "/home",
        title: "Dashboard",
        subtitle: "Overview",
      },
    ];

  // Longest / most specific match wins
  const sorted = [...routes].sort(
    (a, b) =>
      (typeof b.match === "string" ? b.match.length : 0) -
      (typeof a.match === "string" ? a.match.length : 0),
  );

  for (const route of sorted) {
    if (typeof route.match === "string") {
      if (pathname === route.match || pathname.startsWith(`${route.match}/`)) {
        return { title: route.title, subtitle: route.subtitle };
      }
    } else if (route.match.test(pathname)) {
      return { title: route.title, subtitle: route.subtitle };
    }
  }

  // Fallback: humanize last segment
  const segment = pathname.split("/").filter(Boolean).pop() || "Home";
  const title = segment
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  return { title };
}

const allNavItems: NavItem[] = [
  {
    label: "Dashboard",
    icon: Home,
    href: "/home",
    permission: { type: "page", id: "dashboard" },
  },
  {
    label: "Employee Portal",
    icon: User,
    permission: { type: "page", id: "employee-portal" },
    subsections: [
      {
        label: "Requests",
        permission: { type: "section", id: "requests" },
        subsections: [
          {
            label: "Service Request",
            href: "/home/employee-portal/requests/service-requests",
            permission: { type: "subsection", id: "service-request" },
          },
          {
            label: "Purchase Request",
            href: "/home/employee-portal/requests/purchase-requests",
            permission: { type: "subsection", id: "purchase-request" },
          },
          {
            label: "Request for Payment",
            href: "/home/employee-portal/requests/request-for-payment",
            permission: { type: "subsection", id: "request-for-payment" },
          },
          {
            label: "Liquidation",
            href: "/home/employee-portal/requests/liquidation",
            permission: { type: "section", id: "liquidation-emp" },
          },
        ],
      },
      {
        label: "Tickets",
        permission: { type: "section", id: "tickets" },
        subsections: [
          {
            label: "Tickets List",
            href: "/home/employee-portal/tickets/ticket-list",
            permission: { type: "subsection", id: "ticket-list" },
          },
          {
            label: "Create Ticket",
            href: "/home/employee-portal/tickets/create-ticket",
            permission: { type: "subsection", id: "create-ticket" },
          },
          {
            label: "Close Ticket",
            href: "/home/employee-portal/tickets/close-ticket",
            permission: { type: "subsection", id: "close-ticket" },
          },
        ],
      },
    ],
  },
  {
    label: "Finance",
    icon: HandCoins,
    permission: { type: "page", id: "finance" },
    subsections: [
      {
        label: "Service Requests",
        href: "/home/finance/service-requests",
        permission: { type: "section", id: "service-requests" },
      },
      {
        label: "Purchase Requests",
        href: "/home/finance/purchase-requests",
        permission: { type: "section", id: "purchase-requests" },
        badge: "12",
      },
      {
        label: "Review Requests",
        href: "/home/finance/review-requests",
        permission: { type: "section", id: "review-requests" },
      },
      {
        label: "Service Order",
        href: "/home/finance/service-orders",
        permission: { type: "section", id: "service-order" },
      },
      {
        label: "Purchase Order",
        href: "/home/finance/purchase-orders",
        permission: { type: "section", id: "purchase-order" },
      },
      {
        label: "Review Orders",
        href: "/home/finance/review-orders",
        permission: { type: "section", id: "review-orders" },
      },
      {
        label: "Request for Payment",
        href: "/home/finance/request-for-payment",
        permission: { type: "section", id: "rfp-finance" },
      },
      {
        label: "Liquidation",
        href: "/home/finance/liquidation",
        permission: { type: "section", id: "liquidation-fin" },
      },
      {
        label: "Finance Settings",
        href: "/home/finance/settings",
        permission: { type: "section", id: "finance-settings" },
      },
    ],
  },
  {
    label: "Car Booking",
    icon: Car,
    permission: { type: "page", id: "car-booking" },
    subsections: [
      {
        label: "Bookings",
        href: "/home/jmave/bookings",
        permission: { type: "section", id: "bookings" },
        badge: "12",
      },
      {
        label: "Quick Quotations",
        href: "/home/jmave/quick-quotations",
        permission: { type: "section", id: "quick-quotations" },
      },
      {
        label: "Internal Breakdowns",
        href: "/home/jmave/internal-breakdowns",
        permission: { type: "section", id: "internal-breakdowns" },
      },
      {
        label: "Vehicle Rental Agreements",
        href: "/home/jmave/vra",
        permission: { type: "section", id: "vra" },
      },
      {
        label: "Car Booking Settings",
        href: "/home/jmave/settings",
        permission: { type: "section", id: "jmave-settings" },
      },
    ],
  },
  {
    label: "Settings",
    icon: Settings,
    href: "/home/settings",
    permission: { type: "page", id: "settings" },
  },
];

export default function TopNavigation({
  notifications = [],
}: TopNavigationProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const { logout } = useLogout();

  const { hasPageAccess, hasSectionAccess, hasSubsectionAccess, isLoading } =
    usePermissions();

  const { fullName } = useFullName();
  const { email } = useEmail();

  const pageMeta = useMemo(() => getPageMeta(pathname), [pathname]);

  const checkPermission = useCallback(
    (permission?: { type: PermissionType; id: string }) => {
      if (!permission) return true;

      switch (permission.type) {
        case "page":
          return hasPageAccess(permission.id);
        case "section":
          return hasSectionAccess(permission.id);
        case "subsection":
          return hasSubsectionAccess(permission.id);
        default:
          return false;
      }
    },
    [hasPageAccess, hasSectionAccess, hasSubsectionAccess],
  );

  const isActive = useCallback(
    (item: NavItem): boolean => {
      const check = (navItem: NavItem): boolean => {
        if (navItem.href) {
          if (pathname === navItem.href) return true;
          if (pathname.startsWith(`${navItem.href}/`)) return true;
        }
        return navItem.subsections?.some(check) ?? false;
      };
      return check(item);
    },
    [pathname],
  );

  const toggleExpand = useCallback((label: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      next.has(label) ? next.delete(label) : next.add(label);
      return next;
    });
  }, []);

  const filterNavItems = useCallback(
    (items: NavItem[]): NavItem[] => {
      const filter = (navItems: NavItem[]): NavItem[] => {
        return navItems
          .map((item) => {
            if (!checkPermission(item.permission)) return null;

            if (item.subsections) {
              const filteredChildren = filter(item.subsections);

              if (!item.href && filteredChildren.length === 0) return null;

              return {
                ...item,
                subsections: filteredChildren,
              };
            }

            return item;
          })
          .filter(Boolean) as NavItem[];
      };
      return filter(items);
    },
    [checkPermission],
  );

  const navItems = useMemo(() => {
    if (isLoading) return [];
    return filterNavItems(allNavItems);
  }, [isLoading, filterNavItems]);

  const renderNavItem = useCallback(
    function renderNavItem(item: NavItem, depth: number = 0): React.ReactNode {
      const hasSubs = item.subsections?.length;
      const active = isActive(item);
      const expanded = expandedItems.has(item.label);
      const paddingLeft = depth * 16 + 12;

      return (
        <div key={`${depth}-${item.label}`} className="flex flex-col">
          {hasSubs ? (
            <button
              onClick={() => toggleExpand(item.label)}
              className={`group flex items-center gap-3 rounded-md px-3 py-2.5 transition-all duration-200 text-left w-full ${
                active
                  ? "bg-slate-100 text-slate-900"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
              style={{ paddingLeft }}
            >
              {depth === 0 && item.icon && (
                <item.icon
                  className={`h-5 w-5 shrink-0 ${
                    active ? "text-slate-800" : "text-slate-500"
                  }`}
                />
              )}

              {depth > 0 && (
                <div
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    active ? "bg-slate-800" : "bg-slate-300"
                  }`}
                />
              )}

              <span className="text-sm font-medium flex-1 truncate">
                {item.label}
              </span>

              {item.badge && (
                <span className="text-[10px] font-medium uppercase tracking-wider px-1.5 py-0.5 rounded border border-slate-300 text-slate-600 bg-white">
                  {item.badge}
                </span>
              )}

              {expanded ? (
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-slate-500" />
              ) : (
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-slate-500" />
              )}
            </button>
          ) : (
            <Link
              href={item.href!}
              onClick={() => setIsOpen(false)}
              className={`group flex items-center gap-3 rounded-md px-3 py-2.5 transition-all duration-200 ${
                pathname === item.href
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
              style={{ paddingLeft }}
            >
              {depth === 0 && item.icon && (
                <item.icon
                  className={`h-5 w-5 shrink-0 ${
                    pathname === item.href ? "text-white" : "text-slate-500"
                  }`}
                />
              )}

              {depth > 0 && (
                <div
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    pathname === item.href ? "bg-white" : "bg-slate-300"
                  }`}
                />
              )}

              <span className="text-sm font-medium truncate">{item.label}</span>

              <ChevronRight
                className={`ml-auto h-4 w-4 shrink-0 transition-all duration-200 ${
                  pathname === item.href
                    ? "opacity-100 text-slate-300"
                    : "opacity-0 group-hover:opacity-100 text-slate-400"
                }`}
              />
            </Link>
          )}

          {hasSubs && expanded && (
            <div
              className={`mt-0.5 flex flex-col gap-0.5 ${
                depth === 0
                  ? "ml-4 border-l border-slate-200 pl-3"
                  : "ml-2 pl-2"
              }`}
            >
              {item.subsections!.map((sub) => renderNavItem(sub, depth + 1))}
            </div>
          )}
        </div>
      );
    },
    [expandedItems, isActive, pathname, toggleExpand],
  );

  useEffect(() => {
    const findParents = (
      items: NavItem[],
      path: string,
      parents: string[] = [],
    ): string[] => {
      for (const item of items) {
        if (item.href && path.startsWith(item.href)) return parents;

        if (item.subsections) {
          const found = findParents(item.subsections, path, [
            ...parents,
            item.label,
          ]);
          if (found.length) return found;
        }
      }
      return [];
    };

    const parents = findParents(navItems, pathname);

    if (parents.length) {
      setExpandedItems((prev) => new Set([...prev, ...parents]));
    }
  }, [pathname, navItems]);

  const initials = useMemo(() => {
    const parts = fullName?.split(" ") || [];
    return parts.length > 0
      ? parts
          .slice(0, 2)
          .map((p) => p[0]?.toUpperCase() ?? "")
          .join("")
      : "JD";
  }, [fullName]);

  if (isLoading) {
    return (
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white">
        <div className="flex h-14 items-center justify-center px-4">
          <div className="flex items-center gap-3">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-slate-800" />
            <span className="text-sm text-slate-500">
              Loading navigation...
            </span>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white">
      <div className="flex h-14 items-center justify-between px-4 sm:px-6">
        {/* LEFT — menu + page title */}
        <div className="flex items-center gap-3 min-w-0">
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 shrink-0 text-slate-700 hover:bg-slate-50 hover:text-slate-900"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>

            <SheetContent
              side="left"
              className="w-80 p-0 bg-slate-50 border-r border-slate-200"
            >
              <SheetHeader className="border-b border-slate-200 bg-white px-5 py-4">
                <SheetTitle className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-white shadow-sm">
                    <Image
                      src="/astra_logo_small.png"
                      alt="Astra"
                      width={28}
                      height={28}
                      priority
                    />
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-sm font-semibold text-slate-900">
                      Astra Portal
                    </span>
                    <span className="text-xs text-slate-500">
                      Astra Business Solutions
                    </span>
                  </div>
                </SheetTitle>
              </SheetHeader>

              <nav className="flex flex-col gap-0.5 p-3 pb-24">
                {navItems.map((item) => renderNavItem(item))}
              </nav>
            </SheetContent>
          </Sheet>

          {/* Page title (replaces logo) */}
          <div className="min-w-0">
            <h1 className="text-sm font-semibold text-slate-900 truncate leading-tight">
              {pageMeta.title}
            </h1>
            {pageMeta.subtitle && (
              <p className="text-[11px] text-slate-500 truncate leading-tight mt-0.5 hidden sm:block">
                {pageMeta.subtitle}
              </p>
            )}
          </div>
        </div>

        {/* RIGHT */}
        <div className="flex items-center gap-2 shrink-0">
          {/* <Notifications initialNotifications={notifications} /> */}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="h-9 w-9 rounded-full p-0 hover:bg-slate-50"
              >
                <Avatar className="h-8 w-8 border border-slate-200">
                  <AvatarImage src="/avatar.png" />
                  <AvatarFallback className="bg-slate-100 text-xs font-medium text-slate-700">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              className="w-56 border border-slate-200 shadow-sm rounded-md"
            >
              <DropdownMenuLabel className="px-3 py-2.5">
                <div className="flex flex-col space-y-0.5">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {fullName || "User"}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {email || ""}
                  </p>
                </div>
              </DropdownMenuLabel>

              <DropdownMenuSeparator className="bg-slate-100" />

              <DropdownMenuItem className="cursor-pointer text-slate-700 focus:bg-slate-50 focus:text-slate-900">
                <User className="h-4 w-4 mr-2 text-slate-500" />
                Profile
              </DropdownMenuItem>

              <DropdownMenuItem className="cursor-pointer text-slate-700 focus:bg-slate-50 focus:text-slate-900">
                <Settings className="h-4 w-4 mr-2 text-slate-500" />
                Settings
              </DropdownMenuItem>

              <DropdownMenuSeparator className="bg-slate-100" />

              <DropdownMenuItem
                onClick={logout}
                className="cursor-pointer text-rose-700 focus:bg-rose-50 focus:text-rose-700"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
