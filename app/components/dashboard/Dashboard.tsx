import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  ShoppingCart,
  ClipboardList,
  FileText,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  Wallet,
  Receipt,
  BarChart3,
  XCircle,
  LucideIcon,
  ChevronRight,
  Clock,
} from "lucide-react";
import Link from "next/link";
import ExportAllRecordsButton from "./ExportAllRecordsButton";

// --- Your Existing Interfaces (preserve these) ---

export interface ModuleSummary {
  rfpTotal: number;
  rfpPending: number;
  rfpApproved: number;
  rfpRejected: number;
  liqTotal: number;
  liqPending: number;
  liqApproved: number;
  liqRejected: number;
  SOTotal: number;
  SOPending: number;
  SOApproved: number;
  SORejected: number;
  POTotal: number;
  POPending: number;
  POApproved: number;
  PORejected: number;
  SRTotal: number;
  SRPending: number;
  SRApproved: number;
  SRRejected: number;
  PRTotal: number;
  PRPending: number;
  PRApproved: number;
  PRRejected: number;
}

export interface RecentActivity {
  id: string;
  type: string;
  status: string;
  created_at: string;
  user: string;
}

export interface DashboardProps {
  moduleSummary: ModuleSummary;
  recentActivities: RecentActivity[];
}

// --- Internal Types ---

type ModuleKey = "rfp" | "liq" | "SO" | "PO" | "SR" | "PR";

interface ModuleConfig {
  key: ModuleKey;
  title: string;
  href: string;
  icon: LucideIcon;
  description: string;
}

interface ModuleStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

// --- Static Configuration ---
// Corporate: removed per-module colors. One system.

const MODULES: ModuleConfig[] = [
  {
    key: "rfp",
    title: "Requests for Payment",
    href: "/home/finance/request-for-payment",
    icon: CreditCard,
    description: "Payment approvals and processing",
  },
  {
    key: "liq",
    title: "Liquidation",
    href: "/home/finance/liquidation",
    icon: Receipt,
    description: "Expense reimbursements pending",
  },
  {
    key: "SO",
    title: "Service Orders",
    href: "/home/finance/service-orders",
    icon: CheckCircle2,
    description: "Ongoing service agreements",
  },
  {
    key: "PO",
    title: "Purchase Orders",
    href: "/home/finance/purchase-orders",
    icon: ClipboardList,
    description: "Active orders awaiting delivery",
  },
  {
    key: "SR",
    title: "Service Requests",
    href: "/home/finance/service-requests",
    icon: FileText,
    description: "Service approvals and scheduling",
  },
  {
    key: "PR",
    title: "Purchase Requests",
    href: "/home/finance/purchase-requests",
    icon: ShoppingCart,
    description: "Pending approvals and new requests",
  },
];

// --- Helpers (unchanged logic) ---

function getModuleStats(summary: ModuleSummary, key: ModuleKey): ModuleStats {
  return {
    total: summary[`${key}Total` as keyof ModuleSummary] as number,
    pending: summary[`${key}Pending` as keyof ModuleSummary] as number,
    approved: summary[`${key}Approved` as keyof ModuleSummary] as number,
    rejected: summary[`${key}Rejected` as keyof ModuleSummary] as number,
  };
}

function getRelativeTime(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  if (diffInSeconds < 60) return rtf.format(-diffInSeconds, "second");
  if (diffInSeconds < 3600)
    return rtf.format(-Math.floor(diffInSeconds / 60), "minute");
  if (diffInSeconds < 86400)
    return rtf.format(-Math.floor(diffInSeconds / 3600), "hour");
  if (diffInSeconds < 604800)
    return rtf.format(-Math.floor(diffInSeconds / 86400), "day");
  if (diffInSeconds < 2592000)
    return rtf.format(-Math.floor(diffInSeconds / 604800), "week");
  if (diffInSeconds < 31536000)
    return rtf.format(-Math.floor(diffInSeconds / 2592000), "month");
  return rtf.format(-Math.floor(diffInSeconds / 31536000), "year");
}

function calcApprovalRate(stats: ModuleStats): number {
  const total = stats.approved + stats.pending + stats.rejected;
  return total > 0 ? Math.round((stats.approved / total) * 100) : 0;
}

// --- Sub-components ---

function StatCard({
  title,
  value,
  icon: Icon,
  badge,
  variant = "default",
}: {
  title: string;
  value: number;
  icon: LucideIcon;
  badge?: string;
  variant?: "default" | "primary";
}) {
  if (variant === "primary") {
    return (
      <Card className="border border-slate-200 shadow-sm bg-slate-900 text-white rounded-md overflow-hidden">
        <CardContent className="p-4">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">
                {title}
              </p>
              <p className="text-3xl font-semibold tabular-nums">{value}</p>
              {badge && (
                <Badge
                  variant="secondary"
                  className="bg-slate-700 text-slate-200 border-0 mt-2 text-xs font-normal"
                >
                  {badge}
                </Badge>
              )}
            </div>
            <div className="p-2.5 bg-slate-800 rounded-md border border-slate-700">
              <Icon className="h-5 w-5 text-slate-300" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const isPositive = title.includes("Approved");
  return (
    <Card className="border border-slate-200 shadow-sm bg-white rounded-md">
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">
              {title}
            </p>
            <p className="text-3xl font-semibold text-slate-900 tabular-nums">
              {value}
            </p>
          </div>
          <div
            className={`p-2.5 rounded-md border ${
              isPositive
                ? "bg-emerald-50 border-emerald-200"
                : "bg-rose-50 border-rose-200"
            }`}
          >
            <Icon
              className={`h-5 w-5 ${
                isPositive ? "text-emerald-700" : "text-rose-700"
              }`}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ModuleCard({
  config,
  stats,
}: {
  config: ModuleConfig;
  stats: ModuleStats;
}) {
  const approvedPct = calcApprovalRate(stats);

  return (
    <Link href={config.href} className="group block">
      <Card className="h-full border border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200 bg-white rounded-md group-hover:translate-y-[-1px]">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-100 rounded-md border border-slate-200">
                <config.icon className="h-4 w-4 text-slate-700" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 text-sm leading-tight group-hover:text-blue-900 transition-colors">
                  {config.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {config.description}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-slate-500 transition-colors" />
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-100">
            <div>
              <p className="text-xs text-slate-500 mb-0.5">Total</p>
              <p className="text-lg font-semibold text-slate-900 tabular-nums">
                {stats.total}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-0.5">Pending</p>
              <p className="text-lg font-semibold text-amber-700 tabular-nums">
                {stats.pending}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-0.5">Approved</p>
              <p className="text-lg font-semibold text-emerald-700 tabular-nums">
                {stats.approved}
              </p>
            </div>
          </div>

          {stats.total > 0 && (
            <div className="mt-4">
              <div className="flex justify-between text-[11px] text-slate-500 mb-1.5">
                <span>Approval rate</span>
                <span className="font-medium text-slate-700">
                  {approvedPct}%
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-slate-700 rounded-full transition-all duration-500"
                  style={{ width: `${approvedPct}%` }}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

function ActivityRow({ activity }: { activity: RecentActivity }) {
  const statusMeta: Record<string, { dot: string; label: string }> = {
    approved: { dot: "bg-emerald-600", label: "text-emerald-700" },
    rejected: { dot: "bg-rose-600", label: "text-rose-700" },
    pending: { dot: "bg-amber-500", label: "text-amber-700" },
  };

  const meta = statusMeta[activity.status] || {
    dot: "bg-slate-400",
    label: "text-slate-600",
  };

  const initials = activity.user
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex items-center gap-3 py-2 border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors">
      <div className={`w-2 h-2 rounded-full ${meta.dot} shrink-0`} />

      <div className="flex-1 min-w-0 grid grid-cols-[1fr_auto] gap-4 items-center">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="text-sm font-medium text-slate-900 truncate">
              {activity.id}
            </p>
            <span
              className={`text-[10px] font-medium uppercase tracking-wider ${meta.label}`}
            >
              {activity.status}
            </span>
          </div>
          <p className="text-xs text-slate-500">{activity.type}</p>
        </div>

        <div className="text-right shrink-0">
          <p className="text-xs text-slate-400 font-medium">
            {getRelativeTime(activity.created_at)}
          </p>
          <div className="flex items-center justify-end gap-1.5 mt-1">
            <div className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-600">
              {initials}
            </div>
            <span className="text-[11px] text-slate-500">{activity.user}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Main Component ---

export default function Dashboard({
  moduleSummary,
  recentActivities,
}: DashboardProps) {
  const totals = MODULES.reduce(
    (acc, mod) => {
      const stats = getModuleStats(moduleSummary, mod.key);
      return {
        pending: acc.pending + stats.pending,
        approved: acc.approved + stats.approved,
        rejected: acc.rejected + stats.rejected,
      };
    },
    { pending: 0, approved: 0, rejected: 0 },
  );

  const approvalRate =
    totals.approved + totals.pending + totals.rejected > 0
      ? Math.round(
          (totals.approved /
            (totals.approved + totals.pending + totals.rejected)) *
            100,
        )
      : 0;

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      <div className="flex justify-end mb-4">
        <ExportAllRecordsButton />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-4">
        <StatCard
          title="Pending Approvals"
          value={totals.pending}
          icon={Clock}
          variant="primary"
          badge={`${approvalRate}% approval rate`}
        />
        <StatCard
          title="Approved (MTD)"
          value={totals.approved}
          icon={CheckCircle2}
        />
        <StatCard
          title="Rejected (MTD)"
          value={totals.rejected}
          icon={XCircle}
        />
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Module Cards */}
        <div className="xl:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {MODULES.map((config) => (
            <ModuleCard
              key={config.key}
              config={config}
              stats={getModuleStats(moduleSummary, config.key)}
            />
          ))}
        </div>

        {/* Sidebar */}
        <Card className="border border-slate-200 shadow-sm bg-white rounded-md h-fit">
          <CardHeader className="pb-0 border-b border-slate-100">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                  Recent Activity
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Latest transactions across modules
                </CardDescription>
              </div>
              <Badge
                variant="outline"
                className="text-[10px] font-medium uppercase tracking-wider border-slate-300 text-slate-600"
              >
                Live
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div>
              {recentActivities.map((activity, idx) => (
                <ActivityRow key={idx} activity={activity} />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
