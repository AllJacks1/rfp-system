"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Plus,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  Eye,
  ArrowRight,
  CreditCard,
  Calendar,
  User,
  Building2,
  Receipt,
  Check,
  X,
  Printer,
  Car,
} from "lucide-react";
import { DataTableCard, Column } from "@/app/components/cards/DataTableCard";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LiquidationEntry,
  LiquidationInterface,
  LiquidationPageProps,
  RequestForPaymentInterface,
} from "@/lib/interfaces";
import { usePermissions } from "@/hooks/usePermissions";
import { toast } from "sonner";
import { useReactToPrint } from "react-to-print";
import { PrintLiquidation } from "./PrintLiquidation";
import FileGallery from "../FileGallery";

export default function Liquidation({
  rfps,
  liquidatedRFPs: initialLiquidations,
  onApprove,
  onReject,
  module,
}: LiquidationPageProps) {
  const [liquidations, setLiquidations] =
    useState<LiquidationInterface[]>(initialLiquidations);
  const [selectedLiquidation, setSelectedLiquidation] =
    useState<LiquidationInterface | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [approvedRFPDialogOpen, setApprovedRFPDialogOpen] = useState(false);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<"approved" | "rejected" | null>(
    null,
  );
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const router = useRouter();

  const { hasAction } = usePermissions();
  const pathname = usePathname();

  const printContentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: printContentRef,
    documentTitle: selectedLiquidation
      ? `Liquidation_${selectedLiquidation.liquidation_number}`
      : "Liquidation_Details",
    pageStyle: `
      @media print {
        @page { size: A4; margin: 15mm; }
        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .print-only { display: block !important; }
        .no-print { display: none !important; }
      }
    `,
  });

  let currentModule: "employee" | "finance" | null = null;
  if (pathname.startsWith("/home/employee-portal/requests")) {
    currentModule = "employee";
  } else if (pathname.startsWith("/home/finance")) {
    currentModule = "finance";
  }

  const moduleActions: Record<"employee" | "finance", string[]> = {
    employee: ["approve-reject-liq-emp"],
    finance: ["approve-reject-liq-fin"],
  };

  const canApproveReject =
    currentModule !== null &&
    moduleActions[currentModule].some((action) => hasAction(action));

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { className: string; label: string }> = {
      liquidated: {
        className:
          "text-[10px] font-medium uppercase tracking-wider border-emerald-300 text-emerald-700 bg-emerald-50",
        label: "Liquidated",
      },
      for_liquidation: {
        className:
          "text-[10px] font-medium uppercase tracking-wider border-slate-300 text-slate-600 bg-slate-50",
        label: "For Liquidation",
      },
      submitted: {
        className:
          "text-[10px] font-medium uppercase tracking-wider border-amber-300 text-amber-700 bg-amber-50",
        label: "Submitted",
      },
      approved: {
        className:
          "text-[10px] font-medium uppercase tracking-wider border-emerald-300 text-emerald-700 bg-emerald-50",
        label: "Approved",
      },
      rejected: {
        className:
          "text-[10px] font-medium uppercase tracking-wider border-rose-300 text-rose-700 bg-rose-50",
        label: "Rejected",
      },
    };

    const config = statusConfig[status] || statusConfig.submitted;

    return (
      <Badge className={config.className} variant="outline">
        {config.label}
      </Badge>
    );
  };

  const handleView = (liquidation: LiquidationInterface) => {
    setSelectedLiquidation(liquidation);
    setViewDialogOpen(true);
  };

  const handleReviewRFP = () => {
    setApprovedRFPDialogOpen(true);
  };

  const parseEntries = (
    entriesJson: string | LiquidationEntry[],
  ): LiquidationEntry[] => {
    if (Array.isArray(entriesJson)) return entriesJson;
    try {
      return JSON.parse(entriesJson);
    } catch {
      return [];
    }
  };

  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
    }).format(num || 0);
  };

  const handleActionClick = (
    liquidation: LiquidationInterface,
    action: "approved" | "rejected",
  ) => {
    setSelectedLiquidation(liquidation);
    setActionType(action);
    setActionDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!selectedLiquidation || !actionType) return;

    if (actionType === "approved" && onApprove) {
      try {
        setIsApproving(true);
        await onApprove(selectedLiquidation.id);
        setLiquidations((prev) =>
          prev.map((l) =>
            l.id === selectedLiquidation.id ? { ...l, status: "approved" } : l,
          ),
        );
        toast.success("Liquidation approved successfully", {
          description: `Liquidation ${selectedLiquidation.liquidation_number} has been approved.`,
        });
      } catch (error) {
        console.error("Failed to approve liquidation:", error);
        toast.error("Failed to approve liquidation", {
          description:
            "An error occurred while approving the liquidation. Please try again.",
        });
      } finally {
        setIsApproving(false);
      }
    } else if (actionType === "rejected" && onReject) {
      try {
        setIsRejecting(true);
        await onReject(selectedLiquidation.id);
        setLiquidations((prev) =>
          prev.map((l) =>
            l.id === selectedLiquidation.id ? { ...l, status: "rejected" } : l,
          ),
        );
        toast.success("Liquidation rejected", {
          description: `Liquidation ${selectedLiquidation.liquidation_number} has been rejected.`,
        });
      } catch (error) {
        console.error("Failed to reject liquidation:", error);
        toast.error("Failed to reject liquidation", {
          description:
            "An error occurred while rejecting the liquidation. Please try again.",
        });
      } finally {
        setIsRejecting(false);
      }
    }

    setActionDialogOpen(false);
  };

  const stats = [
    {
      title: "Total Requests",
      value: liquidations.length,
      icon: FileText,
      primary: true,
    },
    {
      title: "For Liquidation",
      value: rfps.length,
      icon: DollarSign,
      color: "text-slate-700",
      bgColor: "bg-slate-100 border-slate-200",
    },
    {
      title: "Submitted",
      value: liquidations.filter((l) => l.status === "submitted").length,
      icon: Clock,
      color: "text-amber-700",
      bgColor: "bg-amber-50 border-amber-200",
    },
    {
      title: "Liquidated",
      value: liquidations.filter((l) => l.status === "liquidated").length,
      icon: CheckCircle,
      color: "text-emerald-700",
      bgColor: "bg-emerald-50 border-emerald-200",
    },
    {
      title: "Rejected",
      value: liquidations.filter((l) => l.status === "rejected").length,
      icon: XCircle,
      color: "text-rose-700",
      bgColor: "bg-rose-50 border-rose-200",
    },
  ];

  const columns: Column<LiquidationInterface>[] = [
    {
      key: "liquidation_number",
      header: "Liquidation No.",
      width: "w-[150px]",
      render: (row) => (
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-xs font-medium text-slate-900 tabular-nums">
            {row.liquidation_number}
          </span>
          <span className="text-[10px] text-slate-400">
            RFP: {row.rfp_number}
          </span>
        </div>
      ),
    },
    {
      key: "payable_to",
      header: "Payable To",
      width: "min-w-[160px]",
      render: (row) => (
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium text-slate-900">
            {row.payable_to}
          </span>
          <span className="text-[10px] text-slate-400">{row.department}</span>
        </div>
      ),
    },
    {
      key: "payment_method",
      header: "Payment",
      width: "w-[110px]",
      render: (row) => (
        <span className="text-xs text-slate-700">{row.payment_method}</span>
      ),
    },
    {
      key: "amounts",
      header: "Amounts",
      width: "w-[130px]",
      align: "right",
      render: (row) => {
        const original = parseFloat(row.original_amount);
        const liquidated = parseFloat(row.total_liquidated);
        const hasVariance = original !== liquidated;

        return (
          <div className="flex flex-col items-end gap-0.5">
            <span
              className={cn(
                "font-mono text-xs font-semibold tabular-nums",
                hasVariance ? "text-amber-700" : "text-emerald-700",
              )}
            >
              {formatCurrency(row.total_liquidated)}
            </span>
            {hasVariance && (
              <span className="text-[10px] text-slate-400 line-through tabular-nums">
                {formatCurrency(row.original_amount)}
              </span>
            )}
            {parseFloat(row.remaining_balance) > 0 && (
              <span className="text-[10px] text-rose-600 tabular-nums">
                Bal: {formatCurrency(row.remaining_balance)}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      width: "w-[110px]",
      render: (row) => getStatusBadge(row.status),
    },
    {
      key: "dateSubmitted",
      header: "Date",
      width: "w-[100px]",
      render: (row) => (
        <span className="text-xs text-slate-600 tabular-nums">
          {new Date(row.created_at).toLocaleDateString("en-PH", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </span>
      ),
    },
    {
      key: "requestor",
      header: "Requestor",
      width: "w-[120px]",
      render: (row) => (
        <span className="text-xs text-slate-700 truncate">
          {row.requested_by}
        </span>
      ),
    },
  ];

  const filterOptions = [
    { value: "for_liquidation", label: "For Liquidation" },
    { value: "submitted", label: "Submitted" },
    { value: "liquidated", label: "Liquidated" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
  ];

  const handleCreateLiquidation = (rfp: RequestForPaymentInterface) => {
    setApprovedRFPDialogOpen(false);
    router.push(`/home/${module}/liquidation/liquidate/${rfp.id}`);
  };

  const parseJournalEntries = (data: any) => {
    if (!data) return [];
    if (Array.isArray(data)) return data; 
    if (typeof data === "string") {
      try {
        return JSON.parse(data);
      } catch {
        return [];
      }
    }
    return [];
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8 pb-6 border-b border-slate-200">
        <div className="p-2.5 bg-white border border-slate-200 rounded-md shadow-sm">
          <Receipt className="h-5 w-5 text-slate-700" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Liquidation</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage and track all liquidated requests
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {stats.map((stat) =>
          stat.primary ? (
            <Card
              key={stat.title}
              className="border border-slate-200 shadow-sm bg-slate-900 text-white rounded-md"
            >
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">
                      {stat.title}
                    </p>
                    <p className="text-3xl font-semibold text-white tabular-nums leading-tight">
                      {stat.value}
                    </p>
                  </div>
                  <div className="p-2.5 bg-slate-800 border border-slate-700 rounded-md">
                    <stat.icon className="h-5 w-5 text-slate-300" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card
              key={stat.title}
              className="border border-slate-200 shadow-sm bg-white rounded-md hover:shadow-md hover:border-slate-300 hover:translate-y-[-1px] transition-all duration-200"
            >
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">
                      {stat.title}
                    </p>
                    <p
                      className={`text-3xl font-semibold tabular-nums leading-tight ${stat.color}`}
                    >
                      {stat.value}
                    </p>
                  </div>
                  <div className={`p-2.5 rounded-md border ${stat.bgColor}`}>
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ),
        )}
      </div>

      {/* Data Table */}
      <DataTableCard
        data={liquidations}
        columns={columns}
        keyExtractor={(row) => row.id}
        title="All Liquidated Requests"
        subtitle={`${liquidations.length} total liquidation requests`}
        searchPlaceholder="Search liquidations..."
        searchable
        searchKeys={[
          "liquidation_number",
          "rfp_number",
          "requested_by",
          "department",
          "payable_to",
          "payment_method",
        ]}
        filterable
        filterKey="status"
        filterOptions={filterOptions}
        pagination
        defaultPageSize={10}
        headerActions={
          <Button
            className="bg-slate-900 hover:bg-slate-800 text-white shadow-sm transition-all duration-200"
            onClick={handleReviewRFP}
          >
            <Plus className="mr-2 h-4 w-4" />
            Review RFP Requests
          </Button>
        }
        actions={(row) => (
          <div className="flex gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleView(row)}
              className="h-7 px-2.5 text-[11px] font-medium border-slate-200 text-slate-700 hover:text-slate-900 hover:border-slate-300 hover:bg-slate-50 transition-all duration-200"
            >
              <Eye className="h-3.5 w-3.5 mr-1" />
              View
            </Button>

            {canApproveReject &&
              (row.status === "submitted" ||
                row.status === "for_liquidation") && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleActionClick(row, "approved")}
                    className="h-7 px-2.5 text-[11px] font-medium border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300 transition-all duration-200"
                  >
                    <Check className="h-3.5 w-3.5 mr-1" />
                    Approve
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleActionClick(row, "rejected")}
                    className="h-7 px-2.5 text-[11px] font-medium border-rose-200 text-rose-700 hover:bg-rose-50 hover:border-rose-300 transition-all duration-200"
                  >
                    <X className="h-3.5 w-3.5 mr-1" />
                    Reject
                  </Button>
                </>
              )}
          </div>
        )}
      />

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] p-0 gap-0 flex flex-col overflow-hidden border border-slate-200 rounded-md shadow-sm">
          <DialogHeader className="px-6 py-5 border-b border-slate-200 bg-white shrink-0">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <DialogTitle className="text-xl font-semibold text-slate-900 tracking-tight">
                  Liquidation Details
                </DialogTitle>
                <DialogDescription className="text-sm text-slate-500 mt-1.5 flex items-center gap-2">
                  <span className="font-mono text-slate-700 font-medium tabular-nums">
                    {selectedLiquidation?.liquidation_number}
                  </span>
                </DialogDescription>
              </div>
              {selectedLiquidation && (
                <div className="shrink-0">
                  {getStatusBadge(selectedLiquidation.status)}
                </div>
              )}
            </div>
          </DialogHeader>

          <div ref={printContentRef} className="print-only">
            {selectedLiquidation && (
              <PrintLiquidation liquidation={selectedLiquidation} />
            )}
          </div>

          {selectedLiquidation && (
            <div className="p-6 space-y-5 overflow-y-auto flex-1 bg-slate-50">
              {/* Main Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200">
                  <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                    <FileText className="h-4 w-4 text-slate-700" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                      Liquidation Number
                    </p>
                    <p className="text-sm font-medium text-slate-900 font-mono tabular-nums truncate">
                      {selectedLiquidation.liquidation_number}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200">
                  <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                    <Receipt className="h-4 w-4 text-slate-700" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                      RFP Reference
                    </p>
                    <p className="text-sm font-medium text-slate-900 font-mono tabular-nums truncate">
                      {selectedLiquidation.rfp_number}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200">
                  <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                    <Building2 className="h-4 w-4 text-slate-700" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                      Payable To
                    </p>
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {selectedLiquidation.payable_to}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200">
                  <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                    <CreditCard className="h-4 w-4 text-slate-700" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                      Payment Method
                    </p>
                    <p className="text-sm font-medium text-slate-900">
                      {selectedLiquidation.payment_method}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200">
                  <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                    <User className="h-4 w-4 text-slate-700" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                      Requestor
                    </p>
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {selectedLiquidation.requested_by}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200">
                  <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                    <Building2 className="h-4 w-4 text-slate-700" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                      Department
                    </p>
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {selectedLiquidation.department}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200 sm:col-span-2">
                  <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                    <Calendar className="h-4 w-4 text-slate-700" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                      Date Created
                    </p>
                    <p className="text-sm font-medium text-slate-900">
                      {new Date(
                        selectedLiquidation.created_at,
                      ).toLocaleDateString("en-PH", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Vehicle Information */}
              {selectedLiquidation.vehicle && (
                <div className="border border-slate-200 rounded-md overflow-hidden bg-white">
                  <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
                    <Car className="h-4 w-4 text-slate-700" />
                    <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                      Vehicle Information
                    </h4>
                  </div>
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                        Plate Number
                      </p>
                      <p className="text-sm font-medium text-slate-900 font-mono tabular-nums">
                        {selectedLiquidation.vehicle.plate_number}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                        Type
                      </p>
                      <p className="text-sm font-medium text-slate-900 capitalize">
                        {selectedLiquidation.vehicle.car_type}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                        Owner
                      </p>
                      <p className="text-sm font-medium text-slate-900">
                        {selectedLiquidation.vehicle.owners_first_name}{" "}
                        {selectedLiquidation.vehicle.owners_last_name}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Financial Summary */}
              <div className="border border-slate-200 rounded-md overflow-hidden bg-white">
                <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-slate-700" />
                  <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                    Financial Summary
                  </h4>
                </div>
                <div className="p-4 grid grid-cols-3 gap-3">
                  <div className="text-center p-3 bg-slate-50 rounded-md border border-slate-100">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">
                      Original
                    </p>
                    <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(selectedLiquidation.original_amount)}
                    </p>
                  </div>
                  <div className="text-center p-3 bg-slate-50 rounded-md border border-slate-100">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">
                      Liquidated
                    </p>
                    <p
                      className={cn(
                        "font-mono text-sm font-semibold tabular-nums",
                        parseFloat(selectedLiquidation.total_liquidated) <=
                          parseFloat(selectedLiquidation.original_amount)
                          ? "text-emerald-700"
                          : "text-rose-700",
                      )}
                    >
                      {formatCurrency(selectedLiquidation.total_liquidated)}
                    </p>
                  </div>
                  <div className="text-center p-3 bg-slate-50 rounded-md border border-slate-100">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">
                      Remaining
                    </p>
                    <p
                      className={cn(
                        "font-mono text-sm font-semibold tabular-nums",
                        parseFloat(selectedLiquidation.remaining_balance) === 0
                          ? "text-emerald-700"
                          : "text-amber-700",
                      )}
                    >
                      {formatCurrency(selectedLiquidation.remaining_balance)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Journal Entries */}
              <div className="border border-slate-200 rounded-md overflow-hidden bg-white">
                <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200">
                  <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                    Journal Entries (
                    {
                      parseJournalEntries(selectedLiquidation.journal_entries)
                        .length
                    }
                    )
                  </h4>
                </div>
                <div className="overflow-x-auto">
                  <Table className="border-collapse">
                    <TableHeader>
                      <TableRow className="bg-slate-50 border-b border-slate-200 hover:bg-transparent">
                        <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200">
                          Account Title
                        </TableHead>
                        <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200">
                          Type
                        </TableHead>
                        <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider text-right">
                          Amount
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {parseJournalEntries(
                        selectedLiquidation.journal_entries,
                      ).map((entry: any, idx: number) => (
                        <TableRow
                          key={idx}
                          className={cn(
                            "border-b border-slate-100 last:border-0",
                            idx % 2 === 0 ? "bg-white" : "bg-slate-50/70",
                          )}
                        >
                          <TableCell className="px-3 py-1.5 text-xs text-slate-800 border-r border-slate-100">
                            {entry.accountTitle}
                          </TableCell>
                          <TableCell className="px-3 py-1.5 text-xs capitalize border-r border-slate-100">
                            <span
                              className={
                                entry.entryType === "debit"
                                  ? "text-emerald-700 font-medium"
                                  : "text-rose-700 font-medium"
                              }
                            >
                              {entry.entryType}
                            </span>
                          </TableCell>
                          <TableCell className="px-3 py-1.5 text-xs font-mono font-semibold text-right tabular-nums text-slate-900">
                            {formatCurrency(entry.amount)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {/* Liquidation Entries */}
              <div className="border border-slate-200 rounded-md overflow-hidden bg-white">
                <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200">
                  <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                    Liquidation Entries (
                    {
                      parseEntries(selectedLiquidation.liquidation_entries)
                        .length
                    }
                    )
                  </h4>
                </div>
                <div className="overflow-x-auto">
                  <Table className="border-collapse">
                    <TableHeader>
                      <TableRow className="bg-slate-50 border-b border-slate-200 hover:bg-transparent">
                        <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200">
                          Date
                        </TableHead>
                        <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200">
                          Description
                        </TableHead>
                        <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider text-right">
                          Amount
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {parseEntries(
                        selectedLiquidation.liquidation_entries,
                      ).map((entry, idx) => (
                        <TableRow
                          key={idx}
                          className={cn(
                            "border-b border-slate-100 last:border-0",
                            idx % 2 === 0 ? "bg-white" : "bg-slate-50/70",
                          )}
                        >
                          <TableCell className="px-3 py-1.5 text-xs tabular-nums text-slate-800 border-r border-slate-100">
                            {new Date(entry.date).toLocaleDateString("en-PH", {
                              month: "short",
                              day: "numeric",
                            })}
                          </TableCell>
                          <TableCell className="px-3 py-1.5 text-xs text-slate-700 border-r border-slate-100">
                            {entry.description}
                            {entry.supplier && (
                              <span className="text-[10px] text-slate-400 block">
                                Supplier: {entry.supplier}
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="px-3 py-1.5 text-xs font-mono font-semibold text-right tabular-nums text-slate-900">
                            {formatCurrency(entry.amount)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {/* Supporting Documents */}
              {selectedLiquidation &&
                (() => {
                  const docs = selectedLiquidation.supporting_documents ?? [];
                  return docs.length > 0 ? (
                    <div className="border border-slate-200 rounded-md overflow-hidden bg-white">
                      <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
                        <FileText className="h-4 w-4 text-slate-700" />
                        <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                          Supporting Documents
                        </h4>
                      </div>
                      <div className="p-4">
                        <FileGallery documents={docs} />
                      </div>
                    </div>
                  ) : null;
                })()}

              {/* Approval Info */}
              {selectedLiquidation.approved_by && (
                <div className="bg-white p-4 rounded-md border border-slate-200">
                  <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">
                    {selectedLiquidation.status === "approved"
                      ? "Approval"
                      : selectedLiquidation.status === "rejected"
                        ? "Rejection"
                        : "Processing"}{" "}
                    Details
                  </h4>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {selectedLiquidation.approved_by}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {selectedLiquidation.status === "approved"
                          ? "Approved on"
                          : selectedLiquidation.status === "rejected"
                            ? "Rejected on"
                            : "Processed on"}{" "}
                        {selectedLiquidation.approved_date
                          ? new Date(
                              selectedLiquidation.approved_date,
                            ).toLocaleDateString("en-PH", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })
                          : "—"}
                      </p>
                    </div>
                    {selectedLiquidation.status === "approved" ? (
                      <CheckCircle className="h-6 w-6 text-emerald-600" />
                    ) : selectedLiquidation.status === "rejected" ? (
                      <XCircle className="h-6 w-6 text-rose-600" />
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="px-6 py-4 border-t border-slate-200 bg-white shrink-0 gap-2">
            <Button
              variant="outline"
              onClick={() => setViewDialogOpen(false)}
              className="border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
            >
              Close
            </Button>

            <Button
              variant="outline"
              onClick={handlePrint}
              className="border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
            >
              <Printer className="mr-2 h-4 w-4" />
              Print / PDF
            </Button>

            {canApproveReject &&
              selectedLiquidation &&
              (selectedLiquidation.status === "submitted" ||
                selectedLiquidation.status === "for_liquidation") && (
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setViewDialogOpen(false);
                      handleActionClick(selectedLiquidation, "rejected");
                    }}
                    className="border-rose-200 text-rose-700 hover:bg-rose-50 hover:border-rose-300 transition-all duration-200"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Reject
                  </Button>
                  <Button
                    onClick={() => {
                      setViewDialogOpen(false);
                      handleActionClick(selectedLiquidation, "approved");
                    }}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white transition-all duration-200"
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Approve
                  </Button>
                </>
              )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Action Confirmation Dialog */}
      <Dialog open={actionDialogOpen} onOpenChange={setActionDialogOpen}>
        <DialogContent className="sm:max-w-md border border-slate-200 rounded-md shadow-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              {actionType === "approved" ? (
                <CheckCircle className="h-5 w-5 text-emerald-600" />
              ) : (
                <XCircle className="h-5 w-5 text-rose-600" />
              )}
              {actionType === "approved"
                ? "Approve Liquidation"
                : "Reject Liquidation"}
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-500">
              Are you sure you want to {actionType}{" "}
              <span className="font-medium text-slate-900 font-mono tabular-nums">
                {selectedLiquidation?.liquidation_number}
              </span>
              ?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setActionDialogOpen(false)}
              className="border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmAction}
              disabled={isApproving || isRejecting}
              className={
                actionType === "approved"
                  ? "bg-emerald-700 hover:bg-emerald-800 text-white transition-all duration-200"
                  : "bg-rose-700 hover:bg-rose-800 text-white transition-all duration-200"
              }
            >
              {isApproving || isRejecting ? (
                <Clock className="h-4 w-4 animate-spin" />
              ) : actionType === "approved" ? (
                "Approve"
              ) : (
                "Reject"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approved RFP Dialog */}
      <Dialog
        open={approvedRFPDialogOpen}
        onOpenChange={setApprovedRFPDialogOpen}
      >
        <DialogContent className="sm:max-w-4xl max-h-[85vh] p-0 gap-0 overflow-hidden border border-slate-200 rounded-md shadow-sm">
          <DialogHeader className="px-6 py-5 border-b border-slate-200 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-lg font-semibold text-slate-900 tracking-tight">
                  Approved RFP Requests
                </DialogTitle>
                <DialogDescription className="text-sm text-slate-500 mt-1">
                  Select an approved RFP request to liquidate
                </DialogDescription>
              </div>
              <Badge
                variant="outline"
                className="text-[10px] font-medium uppercase tracking-wider border-emerald-300 text-emerald-700 bg-emerald-50"
              >
                {rfps.length} approved
              </Badge>
            </div>
          </DialogHeader>

          <div className="overflow-y-auto max-h-[calc(85vh-160px)] p-6 bg-slate-50">
            {rfps.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 bg-white border border-slate-200 rounded-md flex items-center justify-center mx-auto mb-3">
                  <CheckCircle className="w-5 h-5 text-slate-400" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">
                  No approved requests
                </h3>
                <p className="text-xs text-slate-500">
                  There are no approved RFP requests available at this time.
                </p>
              </div>
            ) : (
              <div className="border border-slate-200 rounded-md overflow-hidden bg-white">
                <Table className="border-collapse">
                  <TableHeader>
                    <TableRow className="bg-slate-100 border-b border-slate-300 hover:bg-transparent">
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 w-36">
                        RFP Number
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200">
                        Payable To
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 w-28">
                        Payment
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 w-28 text-right">
                        Amount
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 w-20 text-center">
                        Items
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider w-28 text-right">
                        Action
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rfps.map((rfp, idx) => (
                      <TableRow
                        key={rfp.id}
                        className={cn(
                          "border-b border-slate-100 last:border-0 transition-colors",
                          idx % 2 === 0 ? "bg-white" : "bg-slate-50/70",
                          "hover:bg-slate-100/80",
                        )}
                      >
                        <TableCell className="px-3 py-1.5 border-r border-slate-100">
                          <div className="flex flex-col gap-0.5">
                            <span className="font-mono text-xs font-medium text-slate-900 tabular-nums">
                              {rfp.rfp_number}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              PO: {rfp.order_number}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-1.5 border-r border-slate-100">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-xs font-medium text-slate-900 line-clamp-1">
                              {rfp.payable_to}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {rfp.department}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-1.5 border-r border-slate-100">
                          <span className="text-xs text-slate-700">
                            {rfp.payment_method}
                          </span>
                        </TableCell>
                        <TableCell className="px-3 py-1.5 text-right border-r border-slate-100">
                          <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                            {formatCurrency(Number(rfp.total_payable) || 0)}
                          </span>
                        </TableCell>
                        <TableCell className="px-3 py-1.5 text-center border-r border-slate-100">
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 tabular-nums">
                            {rfp.line_items?.length || 0}
                          </span>
                        </TableCell>
                        <TableCell className="px-3 py-1.5 text-right">
                          <Button
                            size="sm"
                            onClick={() => handleCreateLiquidation(rfp)}
                            className="h-7 px-2.5 text-[11px] bg-slate-900 hover:bg-slate-800 text-white gap-1.5 transition-all duration-200"
                          >
                            Liquidate
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>

          <DialogFooter className="px-6 py-4 border-t border-slate-200 bg-white">
            <Button
              variant="outline"
              onClick={() => setApprovedRFPDialogOpen(false)}
              className="border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          .no-print {
            display: none !important;
          }
          .print-only {
            display: block !important;
          }
        }
        @media screen {
          .print-only {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
