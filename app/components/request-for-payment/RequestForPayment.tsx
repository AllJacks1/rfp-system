"use client";

import { useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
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
  Eye,
  ArrowRight,
  Calendar,
  User,
  Building2,
  Download,
  CreditCard,
  Printer,
  Check,
  X,
  Wallet,
  Ban,
  ImageIcon,
  Truck,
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
import { useReactToPrint } from "react-to-print";
import { PrintRequestForPayment } from "@/app/components/request-for-payment/PrintRequestForPayment";
import { cn } from "@/lib/utils";
import {
  RequestForPaymentInterface,
  RequestForPaymentProps,
} from "@/lib/interfaces";
import { usePermissions } from "@/hooks/usePermissions";
import { toast } from "sonner";
import { exportRFPExcel } from "@/lib/csv/generateRFPCSV";
import FileGallery from "../FileGallery";

export default function RequestForPayment({
  rfps,
  rfpExportData,
  orders = [],
  onApprove,
  onReject,
  onCancel,
  module,
}: RequestForPaymentProps) {
  const [rfpList, setRfpList] = useState<RequestForPaymentInterface[]>(rfps);
  const [selectedRfp, setSelectedRfp] =
    useState<RequestForPaymentInterface | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [approvedPODialogOpen, setApprovedPODialogOpen] = useState(false);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<
    "approved" | "rejected" | "cancelled" | null
  >(null);
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const router = useRouter();

  const [showCompanyModal, setShowCompanyModal] = useState(false);

  const { hasAction } = usePermissions();
  const pathname = usePathname();

  let currentModule: "employee" | "finance" | null = null;
  if (pathname.startsWith("/home/employee-portal/requests")) {
    currentModule = "employee";
  } else if (pathname.startsWith("/home/finance")) {
    currentModule = "finance";
  }

  const moduleActions: Record<"employee" | "finance", string[]> = {
    employee: ["approve-reject-rfp-emp"],
    finance: ["approve-reject-rfp-fin"],
  };

  const canApproveReject =
    currentModule !== null &&
    moduleActions[currentModule].some((action) => hasAction(action));

  const printContentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: printContentRef,
    documentTitle: selectedRfp
      ? `RFP_${selectedRfp.rfp_number}`
      : "RFP_Details",
    pageStyle: `
      @media print {
        @page { size: A4; margin: 15mm; }
        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .print-only { display: block !important; }
        .no-print { display: none !important; }
      }
    `,
  });

  const availableCompanies = useMemo(() => {
    if (!rfpExportData || rfpExportData.length === 0) return [];

    const companies = rfpExportData
      .map((item) => item?.company?.name || item?.company || "Unknown")
      .filter((company): company is string => Boolean(company));

    return [...new Set(companies)].sort();
  }, [rfpExportData]);

  const exportToExcel = async () => {
    if (!rfpExportData?.length) {
      toast.error("No RFP data available to export");
      return;
    }

    if (availableCompanies.length === 0) {
      toast.error("No companies found in the data");
      return;
    }

    if (availableCompanies.length === 1) {
      const company = availableCompanies[0];
      const filteredData = rfpExportData.filter(
        (item) => (item?.company?.name || item?.company) === company,
      );
      await exportRFPExcel(filteredData);
      return;
    }

    setShowCompanyModal(true);
  };

  const handleCompanyExport = async (company: string) => {
    if (!rfpExportData) return;

    const filteredData = rfpExportData.filter(
      (item) => (item?.company?.name || item?.company) === company,
    );

    if (filteredData.length === 0) {
      toast.error(`No RFP data found for ${company}`);
      return;
    }

    await exportRFPExcel(filteredData);
    setShowCompanyModal(false);
  };

  const getStatusBadge = (status: string) => {
    const normalized = status.toLowerCase();

    const base = "text-[11px] font-medium uppercase tracking-wide border";

    const styles: Record<string, string> = {
      "for approval": "border-amber-200 bg-amber-50 text-amber-700",
      submitted: "border-sky-200 bg-sky-50 text-sky-700",
      approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
      rejected: "border-rose-200 bg-rose-50 text-rose-700",
      cancelled: "border-slate-200 bg-slate-50 text-slate-600",
      liquidated: "border-violet-200 bg-violet-50 text-violet-700",
    };

    const label = normalized.replace(/\b\w/g, (char) => char.toUpperCase());

    return (
      <Badge
        variant="outline"
        className={`${base} ${
          styles[normalized] ?? "border-slate-200 bg-slate-50 text-slate-600"
        }`}
      >
        {label}
      </Badge>
    );
  };

  const parseAmount = (value: string | number | null | undefined): number => {
    if (value === null || value === undefined) return 0;
    if (typeof value === "number") return isNaN(value) ? 0 : value;
    const parsed = parseFloat(value.toString().replace(/[₱$,\s]/g, ""));
    return isNaN(parsed) ? 0 : parsed;
  };

  const formatCurrency = (
    value: string | number | null | undefined,
  ): string => {
    const num = parseAmount(value);
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
    }).format(num);
  };

  const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return "—";
    try {
      return new Date(dateString).toLocaleDateString("en-PH", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  const handleView = (rfp: RequestForPaymentInterface) => {
    setSelectedRfp(rfp);
    setViewDialogOpen(true);
  };

  const handleReviewOrders = () => {
    setApprovedPODialogOpen(true);
  };

  const handleCreateRFP = (
    order: NonNullable<RequestForPaymentProps["orders"]>[number],
  ) => {
    setApprovedPODialogOpen(false);
    router.push(`/home/${module}/request-for-payment/create-rfp/${order.id}`);
  };

  const handleActionClick = (
    rfp: RequestForPaymentInterface,
    action: "approved" | "rejected" | "cancelled",
  ) => {
    setSelectedRfp(rfp);
    setActionType(action);
    setActionDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!selectedRfp || !actionType) return;

    if (actionType === "approved" && onApprove) {
      try {
        setIsApproving(true);
        await onApprove(selectedRfp.id);
        setRfpList((prev) =>
          prev.map((r) =>
            r.id === selectedRfp.id ? { ...r, status: "approved" } : r,
          ),
        );
        toast.success("Request for Payment approved successfully", {
          description: `Request for Payment ${selectedRfp.rfp_number} has been approved.`,
        });
      } catch (error) {
        console.error("Failed to approve RFP:", error);
        toast.error("Failed to approve Request for Payment", {
          description: `Request for Payment ${selectedRfp.rfp_number} failed to be approved.`,
        });
      } finally {
        setIsApproving(false);
      }
    } else if (actionType === "cancelled" && onCancel) {
      try {
        setIsCancelling(true);
        await onCancel(selectedRfp.id);
        setRfpList((prev) =>
          prev.map((r) =>
            r.id === selectedRfp.id ? { ...r, status: "cancelled" } : r,
          ),
        );
        toast.success("Request for Payment cancelled successfully", {
          description: `Request for Payment ${selectedRfp.rfp_number} has been cancelled.`,
        });
      } catch (error) {
        console.error("Failed to cancelled RFP:", error);
        toast.error("Failed to cancel Request for Payment", {
          description: `Request for Payment ${selectedRfp.rfp_number} failed to be cancelled.`,
        });
      } finally {
        setIsCancelling(false);
      }
    } else if (actionType === "rejected" && onReject) {
      try {
        setIsRejecting(true);
        await onReject(selectedRfp.id);
        toast.success("Request for Payment rejected", {
          description: `Request for Payment ${selectedRfp.rfp_number} has been rejected.`,
        });
        setRfpList((prev) =>
          prev.map((r) =>
            r.id === selectedRfp.id ? { ...r, status: "rejected" } : r,
          ),
        );
      } catch (error) {
        console.error("Failed to reject RFP:", error);
        toast.error("Failed to reject Request for Payment", {
          description: `Request for Payment ${selectedRfp.rfp_number} failed to be rejected.`,
        });
      } finally {
        setIsRejecting(false);
      }
    }

    setActionDialogOpen(false);
    setSelectedRfp(null);
    setActionType(null);
  };

  const stats = [
    {
      title: "Total Requests",
      value: rfpList.length,
      icon: FileText,
      primary: true,
    },
    {
      title: "For Approval",
      value: rfpList.filter(
        (r) => r.status === "for approval" || r.status === "submitted",
      ).length,
      icon: Clock,
      color: "text-amber-700",
      bgColor: "bg-amber-50 border-amber-200",
    },
    {
      title: "Approved",
      value: rfpList.filter((r) => r.status === "approved").length,
      icon: CheckCircle,
      color: "text-emerald-700",
      bgColor: "bg-emerald-50 border-emerald-200",
    },
    {
      title: "Liquidated",
      value: rfpList.filter((r) => r.status === "liquidated").length,
      icon: Wallet,
      color: "text-slate-700",
      bgColor: "bg-slate-100 border-slate-200",
    },
    {
      title: "Rejected / Cancelled",
      value: rfpList.filter(
        (r) => r.status === "rejected" || r.status === "cancelled",
      ).length,
      icon: XCircle,
      color: "text-rose-700",
      bgColor: "bg-rose-50 border-rose-200",
    },
  ];

  const columns: Column<RequestForPaymentInterface>[] = [
    {
      key: "rfp_number",
      header: "RFP #",
      width: "w-[140px]",
      render: (row) => (
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-xs font-medium text-slate-900 tabular-nums">
            {row.rfp_number}
          </span>
          <span className="text-[10px] text-slate-400">
            PO: {row.order_number}
          </span>
        </div>
      ),
    },
    {
      key: "payable_to",
      header: "Payable To",
      width: "min-w-[160px]",
      render: (row) => (
        <span className="text-xs font-medium text-slate-900 line-clamp-1">
          {row.payable_to || "—"}
        </span>
      ),
    },
    {
      key: "description",
      header: "Description",
      width: "min-w-[180px]",
      render: (row) => (
        <div className="flex flex-col gap-0.5 max-w-xs">
          <span
            className="text-xs font-medium text-slate-900 line-clamp-2 break-words"
            title={row.description}
          >
            {row.description}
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
        <span className="text-xs text-slate-700">
          {row.payment_method || "—"}
        </span>
      ),
    },
    {
      key: "requested_by",
      header: "Requestor",
      width: "w-[130px]",
      render: (row) => (
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium text-slate-900">
            {row.requested_by}
          </span>
          <span className="text-[10px] text-slate-400">{row.department}</span>
        </div>
      ),
    },
    {
      key: "total_payable",
      header: "Amount",
      width: "w-[110px]",
      align: "right",
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
          {formatCurrency(row.total_payable)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      width: "w-[110px]",
      render: (row) => getStatusBadge(row.status),
    },
    {
      key: "created_at",
      header: "Date",
      sortable: true,
      width: "w-[100px]",
      render: (row) => (
        <span className="text-xs text-slate-600 tabular-nums">
          {formatDate(row.created_at)}
        </span>
      ),
    },
  ];

  const filterOptions = [
    { value: "for approval", label: "For Approval" },
    { value: "approved", label: "Approved" },
    { value: "liquidated", label: "Liquidated" },
    { value: "rejected", label: "Rejected" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8 pb-6 border-b border-slate-200">
        <div className="p-2.5 bg-white border border-slate-200 rounded-md shadow-sm">
          <FileText className="h-5 w-5 text-slate-700" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Requests for Payment
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage payment authorizations and track RFP status
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        {stats.map((stat) =>
          stat.primary ? (
            <Card
              key={stat.title}
              className="border border-slate-200 shadow-sm bg-slate-900 text-white rounded-md"
            >
              <CardContent className="px-4 py-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wide mb-0.5">
                      {stat.title}
                    </p>
                    <p className="text-xl font-semibold text-white tabular-nums leading-tight">
                      {stat.value}
                    </p>
                  </div>
                  <div className="p-1.5 bg-slate-800 border border-slate-700 rounded-md">
                    <stat.icon className="h-4 w-4 text-slate-300" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card
              key={stat.title}
              className="border border-slate-200 shadow-sm bg-white rounded-md hover:shadow-md hover:border-slate-300 hover:translate-y-[-1px] transition-all duration-200"
            >
              <CardContent className="px-4 py-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wide mb-0.5">
                      {stat.title}
                    </p>
                    <p
                      className={`text-xl font-semibold tabular-nums leading-tight ${stat.color}`}
                    >
                      {stat.value}
                    </p>
                  </div>
                  <div className={`p-1.5 rounded-md border ${stat.bgColor}`}>
                    <stat.icon className={`h-4 w-4 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ),
        )}
      </div>

      {/* Data Table */}
      <DataTableCard<RequestForPaymentInterface>
        data={rfpList}
        columns={columns}
        keyExtractor={(row) => row.id}
        title="Payment Requests"
        subtitle={`${rfpList.length} total requests in the system`}
        searchPlaceholder="Search by RFP number, payable to, requestor..."
        searchable
        searchKeys={[
          "rfp_number",
          "order_number",
          "payable_to",
          "requested_by",
          "department",
          "payment_method",
          "description",
        ]}
        filterable
        filterKey="status"
        filterOptions={filterOptions}
        pagination
        defaultPageSize={10}
        headerActions={
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={exportToExcel}
              className="h-9 border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
            >
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
            <Button
              onClick={handleReviewOrders}
              className="h-9 bg-slate-900 hover:bg-slate-800 text-white shadow-sm transition-all duration-200"
            >
              <Plus className="mr-2 h-4 w-4" />
              Create RFP from POs
            </Button>
          </div>
        }
        actions={(row) => (
          <div className="flex gap-1.5 flex-wrap justify-end">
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
              (row.status === "for approval" || row.status === "submitted") && (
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

            {row.status === "approved" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  router.push(`/home/${module}/liquidation/liquidate/${row.id}`)
                }
                className="h-7 px-2.5 text-[11px] font-medium border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
              >
                <Wallet className="h-3.5 w-3.5 mr-1" />
                Liquidate
              </Button>
            )}

            {row.status !== "liquidated" &&
              row.status !== "cancelled" &&
              row.status !== "for approval" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleActionClick(row, "cancelled")}
                  className="h-7 px-2.5 text-[11px] font-medium border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300 transition-all duration-200"
                >
                  <XCircle className="h-3.5 w-3.5 mr-1" />
                  Cancel
                </Button>
              )}
          </div>
        )}
      />

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] p-0 gap-0 flex flex-col overflow-hidden border border-slate-200 rounded-md shadow-sm">
          <DialogHeader className="px-6 py-5 border-b border-slate-200 bg-white shrink-0 no-print">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <DialogTitle className="text-xl font-semibold text-slate-900 tracking-tight">
                    RFP Details
                  </DialogTitle>
                  {selectedRfp && getStatusBadge(selectedRfp.status)}
                </div>
                <DialogDescription className="text-sm text-slate-500 mt-1">
                  Reference:{" "}
                  <span className="font-mono font-medium text-slate-700 tabular-nums">
                    {selectedRfp?.rfp_number}
                  </span>
                </DialogDescription>
              </div>
              {selectedRfp && (
                <div className="text-right shrink-0">
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                    Total Amount
                  </p>
                  <p className="text-xl font-semibold font-mono text-slate-900 tabular-nums">
                    {formatCurrency(selectedRfp.total_payable)}
                  </p>
                </div>
              )}
            </div>
          </DialogHeader>

          <div ref={printContentRef} className="print-only">
            {selectedRfp && <PrintRequestForPayment rfp={selectedRfp} />}
          </div>

          {selectedRfp && (
            <div className="overflow-y-auto flex-1 no-print bg-slate-50">
              <div className="p-6 space-y-5">
                {/* Payee & Payment Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white p-4 rounded-md border border-slate-200">
                    <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <User className="h-3.5 w-3.5 text-slate-500" />
                      Payee Information
                    </h4>
                    <div className="space-y-2.5">
                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                          Payable To
                        </p>
                        <p className="text-sm font-medium text-slate-900">
                          {selectedRfp.payable_to}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                          Contact Number
                        </p>
                        <p className="text-sm text-slate-700">
                          {selectedRfp.contact_number}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                          Department
                        </p>
                        <p className="text-sm text-slate-700">
                          {selectedRfp.department}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-md border border-slate-200">
                    <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <CreditCard className="h-3.5 w-3.5 text-slate-500" />
                      Payment Details
                    </h4>
                    <div className="space-y-2.5">
                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                          Method
                        </p>
                        <p className="text-sm font-medium text-slate-900">
                          {selectedRfp.payment_method}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                          Due Date
                        </p>
                        <p className="text-sm text-slate-700">
                          {formatDate(selectedRfp.due_date)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                          Order Reference
                        </p>
                        <p className="text-sm font-mono text-slate-700 tabular-nums">
                          {selectedRfp.order_number}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Requestor Info */}
                <div className="bg-white p-4 rounded-md border border-slate-200">
                  <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Building2 className="h-3.5 w-3.5 text-slate-500" />
                    Request Information
                  </h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                        Requested By
                      </p>
                      <p className="text-sm font-medium text-slate-900">
                        {selectedRfp.requested_by}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                        Request Date
                      </p>
                      <p className="text-sm text-slate-700">
                        {formatDate(selectedRfp.request_date)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                        Created At
                      </p>
                      <p className="text-sm text-slate-700">
                        {formatDate(selectedRfp.created_at)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Journal Entries */}
                {selectedRfp?.journal_entries?.length ? (
                  <div className="border border-slate-200 rounded-md overflow-hidden bg-white">
                    <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-slate-700" />
                      <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                        Journal Entries
                      </h4>
                    </div>
                    <div className="overflow-x-auto">
                      <Table className="border-collapse">
                        <TableHeader>
                          <TableRow className="bg-slate-50 border-b border-slate-200 hover:bg-transparent">
                            <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200">
                              Account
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
                          {selectedRfp.journal_entries.map((je, idx) => (
                            <TableRow
                              key={idx}
                              className={cn(
                                "border-b border-slate-100 last:border-0",
                                idx % 2 === 0 ? "bg-white" : "bg-slate-50/70",
                              )}
                            >
                              <TableCell className="px-3 py-1.5 text-xs text-slate-800 border-r border-slate-100">
                                {je.accountTitle}
                              </TableCell>
                              <TableCell className="px-3 py-1.5 text-xs capitalize border-r border-slate-100">
                                <span
                                  className={
                                    je.entryType === "debit"
                                      ? "text-emerald-700 font-medium"
                                      : "text-rose-700 font-medium"
                                  }
                                >
                                  {je.entryType}
                                </span>
                              </TableCell>
                              <TableCell className="px-3 py-1.5 text-right font-mono text-xs tabular-nums text-slate-900">
                                {formatCurrency(je.amount)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                ) : null}

                {/* Vehicle Information */}
                {selectedRfp?.vehicle && (
                  <div className="border border-slate-200 rounded-md overflow-hidden bg-white">
                    <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
                      <Truck className="h-4 w-4 text-slate-700" />
                      <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                        Vehicle Information
                      </h4>
                    </div>
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                          Type
                        </p>
                        <p className="text-sm font-medium text-slate-900 capitalize">
                          {selectedRfp.vehicle.car_type}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                          Plate Number
                        </p>
                        <p className="text-sm font-medium text-slate-900 font-mono tabular-nums">
                          {selectedRfp.vehicle.plate_number}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                          Owner
                        </p>
                        <p className="text-sm font-medium text-slate-900">
                          {selectedRfp.vehicle.owners_first_name}{" "}
                          {selectedRfp.vehicle.owners_last_name}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Line Items */}
                {selectedRfp.line_items?.length > 0 && (
                  <div className="border border-slate-200 rounded-md overflow-hidden bg-white">
                    <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-slate-700" />
                      <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                        Itemized Expenses
                      </h4>
                    </div>
                    <div className="overflow-x-auto">
                      <Table className="border-collapse">
                        <TableHeader>
                          <TableRow className="bg-slate-50 border-b border-slate-200 hover:bg-transparent">
                            <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 w-28">
                              Invoice #
                            </TableHead>
                            <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200">
                              Particulars
                            </TableHead>
                            <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 text-center w-14">
                              Qty
                            </TableHead>
                            <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 text-right w-24">
                              Unit Price
                            </TableHead>
                            <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 text-right w-24">
                              Amount
                            </TableHead>
                            <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider w-24">
                              Charge To
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {selectedRfp.line_items.map((item, idx) => (
                            <TableRow
                              key={item.invoice_number || idx}
                              className={cn(
                                "border-b border-slate-100 last:border-0",
                                idx % 2 === 0 ? "bg-white" : "bg-slate-50/70",
                              )}
                            >
                              <TableCell className="px-3 py-1.5 font-mono text-xs text-slate-600 tabular-nums border-r border-slate-100">
                                {item.invoice_number}
                              </TableCell>
                              <TableCell className="px-3 py-1.5 text-xs text-slate-900 border-r border-slate-100">
                                {item.particulars}
                              </TableCell>
                              <TableCell className="px-3 py-1.5 text-center text-xs tabular-nums border-r border-slate-100">
                                {item.qty}
                              </TableCell>
                              <TableCell className="px-3 py-1.5 text-right font-mono text-xs tabular-nums border-r border-slate-100">
                                {formatCurrency(item.price)}
                              </TableCell>
                              <TableCell className="px-3 py-1.5 text-right font-mono text-xs font-semibold tabular-nums text-slate-900 border-r border-slate-100">
                                {formatCurrency(item.total_amount)}
                              </TableCell>
                              <TableCell className="px-3 py-1.5 text-xs text-slate-600">
                                {item.charge_to || "—"}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                    <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                          Total Payable
                        </span>
                        <span className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
                          {formatCurrency(selectedRfp.total_payable)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Supporting Documents */}
                {selectedRfp.supporting_documents &&
                  selectedRfp.supporting_documents.length > 0 && (
                    <div className="border border-slate-200 rounded-md overflow-hidden bg-white">
                      <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
                        <ImageIcon className="h-4 w-4 text-slate-700" />
                        <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                          Supporting Documents
                        </h4>
                      </div>
                      <div className="p-4">
                        <FileGallery
                          documents={selectedRfp.supporting_documents}
                          orderNumber={
                            selectedRfp.rfp_number || selectedRfp.order_number
                          }
                        />
                      </div>
                    </div>
                  )}

                {/* Approval Info */}
                {selectedRfp.approved_by && (
                  <div className="bg-white p-4 rounded-md border border-slate-200">
                    <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">
                      {selectedRfp.status === "approved"
                        ? "Approval"
                        : selectedRfp.status === "rejected"
                          ? "Rejection"
                          : "Processing"}{" "}
                      Details
                    </h4>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {selectedRfp.approved_by}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {selectedRfp.status === "approved"
                            ? "Approved on"
                            : selectedRfp.status === "rejected"
                              ? "Rejected on"
                              : "Processed on"}{" "}
                          {formatDate(selectedRfp.approved_date)}
                        </p>
                      </div>
                      {selectedRfp.status === "approved" ? (
                        <CheckCircle className="h-6 w-6 text-emerald-600" />
                      ) : selectedRfp.status === "rejected" ? (
                        <XCircle className="h-6 w-6 text-rose-600" />
                      ) : (
                        <Wallet className="h-6 w-6 text-slate-500" />
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <DialogFooter className="px-6 py-4 border-t border-slate-200 bg-white shrink-0 no-print gap-2">
            <Button
              variant="outline"
              onClick={() => setViewDialogOpen(false)}
              className="border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
            >
              Close
            </Button>
            <Button
              variant="outline"
              onClick={() => handlePrint()}
              className="border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
            >
              <Printer className="mr-2 h-4 w-4" />
              Print / PDF
            </Button>
            {canApproveReject &&
              selectedRfp &&
              (selectedRfp.status === "for approval" ||
                selectedRfp.status === "submitted") && (
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setViewDialogOpen(false);
                      handleActionClick(selectedRfp, "rejected");
                    }}
                    className="border-rose-200 text-rose-700 hover:bg-rose-50 hover:border-rose-300 transition-all duration-200"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Reject
                  </Button>
                  <Button
                    onClick={() => {
                      setViewDialogOpen(false);
                      handleActionClick(selectedRfp, "approved");
                    }}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white transition-all duration-200"
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Approve
                  </Button>
                </>
              )}
            {selectedRfp && selectedRfp.status === "approved" && (
              <Button
                onClick={() => {
                  setViewDialogOpen(false);
                  router.push(
                    `/home/finance/liquidation/liquidate/${selectedRfp.id}`,
                  );
                }}
                className="bg-slate-900 hover:bg-slate-800 text-white transition-all duration-200"
              >
                <Wallet className="h-4 w-4 mr-2" />
                Liquidate
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Action Confirmation Dialog */}
      <Dialog open={actionDialogOpen} onOpenChange={setActionDialogOpen}>
        <DialogContent className="sm:max-w-md border border-slate-200 rounded-md shadow-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              {actionType === "approved" && (
                <CheckCircle className="h-5 w-5 text-emerald-600" />
              )}
              {actionType === "rejected" && (
                <XCircle className="h-5 w-5 text-rose-600" />
              )}
              {actionType === "cancelled" && (
                <Ban className="h-5 w-5 text-slate-600" />
              )}
              {actionType === "approved" && "Approve RFP"}
              {actionType === "rejected" && "Reject RFP"}
              {actionType === "cancelled" && "Cancel RFP"}
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-500">
              Are you sure you want to{" "}
              {actionType === "cancelled" ? "cancel" : actionType}{" "}
              <span className="font-medium text-slate-900 font-mono tabular-nums">
                {selectedRfp?.rfp_number}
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
              Close
            </Button>
            <Button
              onClick={handleConfirmAction}
              disabled={isApproving || isRejecting || isCancelling}
              className={
                actionType === "approved"
                  ? "bg-emerald-700 hover:bg-emerald-800 text-white transition-all duration-200"
                  : actionType === "rejected"
                    ? "bg-rose-700 hover:bg-rose-800 text-white transition-all duration-200"
                    : "bg-slate-800 hover:bg-slate-900 text-white transition-all duration-200"
              }
            >
              {isApproving || isRejecting || isCancelling ? (
                <Clock className="h-4 w-4 animate-spin" />
              ) : actionType === "approved" ? (
                "Approve"
              ) : actionType === "rejected" ? (
                "Reject"
              ) : (
                "Cancel RFP"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approved Orders Dialog */}
      <Dialog
        open={approvedPODialogOpen}
        onOpenChange={setApprovedPODialogOpen}
      >
        <DialogContent className="sm:max-w-3xl max-h-[85vh] p-0 gap-0 overflow-hidden border border-slate-200 rounded-md shadow-sm">
          <DialogHeader className="px-6 py-5 border-b border-slate-200 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-lg font-semibold text-slate-900 tracking-tight">
                  Approved Orders
                </DialogTitle>
                <DialogDescription className="text-sm text-slate-500 mt-1">
                  Select an approved SO or PO to generate a new payment request
                </DialogDescription>
              </div>
              <Badge
                variant="outline"
                className="text-[10px] font-medium uppercase tracking-wider border-slate-300 text-slate-600 bg-slate-50"
              >
                {orders.length} available
              </Badge>
            </div>
          </DialogHeader>

          <div className="overflow-y-auto max-h-[calc(85vh-160px)] p-6 bg-slate-50">
            {orders.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 bg-white border border-slate-200 rounded-md flex items-center justify-center mx-auto mb-3">
                  <CheckCircle className="w-5 h-5 text-slate-400" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">
                  No approved orders
                </h3>
                <p className="text-xs text-slate-500">
                  There are no approved orders available at this time.
                </p>
              </div>
            ) : (
              <div className="border border-slate-200 rounded-md overflow-hidden bg-white">
                <Table className="border-collapse">
                  <TableHeader>
                    <TableRow className="bg-slate-100 border-b border-slate-300 hover:bg-transparent">
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 w-36">
                        PO Reference
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200">
                        Description
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 w-36">
                        Type
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider w-32 text-right">
                        Action
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order, idx) => (
                      <TableRow
                        key={order.id}
                        className={cn(
                          "border-b border-slate-100 last:border-0 transition-colors",
                          idx % 2 === 0 ? "bg-white" : "bg-slate-50/70",
                          "hover:bg-slate-100/80",
                        )}
                      >
                        <TableCell className="px-3 py-1.5 border-r border-slate-100">
                          <span className="font-mono text-xs font-medium text-slate-900 tabular-nums">
                            {order.order_number}
                          </span>
                        </TableCell>
                        <TableCell className="px-3 py-1.5 border-r border-slate-100">
                          <span className="text-xs font-medium text-slate-900 truncate max-w-[250px] block">
                            {order.description}
                          </span>
                        </TableCell>
                        <TableCell className="px-3 py-1.5 border-r border-slate-100">
                          <Badge
                            variant="outline"
                            className="text-[10px] font-medium uppercase tracking-wider border-slate-300 text-slate-600"
                          >
                            {order.service_category}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-3 py-1.5 text-right">
                          <Button
                            size="sm"
                            onClick={() => handleCreateRFP(order)}
                            className="h-7 px-2.5 text-[11px] bg-slate-900 hover:bg-slate-800 text-white gap-1.5 transition-all duration-200"
                          >
                            Create RFP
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
              onClick={() => setApprovedPODialogOpen(false)}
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

      {/* Company Export Modal */}
      {showCompanyModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-md border border-slate-200 shadow-sm p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-slate-900 mb-1">
              Export RFPs by Company
            </h2>
            <p className="text-sm text-slate-500 mb-4">
              Select a company to export:
            </p>

            <div className="max-h-80 overflow-y-auto space-y-1 mb-6 border border-slate-200 rounded-md">
              {availableCompanies.map((company) => {
                const count =
                  rfpExportData?.filter(
                    (item) =>
                      (item?.company?.name || item?.company) === company,
                  ).length || 0;

                return (
                  <button
                    key={company}
                    onClick={() => handleCompanyExport(company)}
                    className="w-full text-left px-4 py-2.5 hover:bg-slate-50 transition-colors flex items-center justify-between border-b border-slate-100 last:border-0"
                  >
                    <span className="text-sm font-medium text-slate-900">
                      {company}
                    </span>
                    <span className="text-xs text-slate-400 tabular-nums">
                      {count} RFPs
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end">
              <Button
                variant="outline"
                onClick={() => setShowCompanyModal(false)}
                className="border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
