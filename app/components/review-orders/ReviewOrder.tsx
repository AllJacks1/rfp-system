"use client";

import { useState, useMemo, useRef } from "react";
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
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Check,
  X,
  Printer,
  DollarSign,
  Package,
  Building2,
  Truck,
  User,
  Calendar,
  CreditCard,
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
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import {
  colors,
  Item,
  Order,
  Request,
  ReviewOrderProps,
} from "@/lib/interfaces";
import { PrintServiceOrder } from "../service-orders/PrintServiceOrderPage";
import { useReactToPrint } from "react-to-print";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const calculateTotal = (items: Item[]): number => {
  return items.reduce((sum, item) => {
    const qty = parseFloat(item.quantity) || 0;
    const price = parseFloat(item.unitPrice) || 0;
    return sum + qty * price;
  }, 0);
};

const formatCurrency = (value: string | number | undefined | null): string => {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(amount);
};

export default function ReviewOrder({ orders, units }: ReviewOrderProps) {
  const [orderList, setOrderList] = useState<Order[]>(orders);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<"approved" | "rejected" | null>(
    null,
  );
  const [rejectionReason, setRejectionReason] = useState("");
  const supabase = createClient();

  const contentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef,
    documentTitle: selectedOrder?.order_number
      ? `Order_${selectedOrder.order_number}`
      : "Order_Details",
    pageStyle: `
      @media print {
        @page { size: A4; margin: 10mm; }
        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .print-content { padding: 0 !important; }
      }
    `,
  });

  const getStatusBadge = (
    status: Order["status"],
    rejectionReason?: string,
  ) => {
    const styles: Record<string, string> = {
      "for approval":
        "text-[10px] font-medium uppercase tracking-wider border-amber-300 text-amber-700 bg-amber-50",
      approved:
        "text-[10px] font-medium uppercase tracking-wider border-emerald-300 text-emerald-700 bg-emerald-50",
      rejected:
        "text-[10px] font-medium uppercase tracking-wider border-rose-300 text-rose-700 bg-rose-50",
    };

    const label =
      status === "for approval"
        ? "For Approval"
        : status.charAt(0).toUpperCase() + status.slice(1);

    const badge = (
      <Badge
        className={
          styles[status] ||
          "text-[10px] font-medium uppercase tracking-wider border-slate-300 text-slate-600"
        }
        variant="outline"
      >
        {label}
      </Badge>
    );

    if (status === "rejected" && rejectionReason?.trim()) {
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>{badge}</TooltipTrigger>
            <TooltipContent className="max-w-xs text-left">
              <p className="font-medium text-xs">Rejection Reason</p>
              <p className="text-xs text-slate-300 mt-0.5">{rejectionReason}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }

    return badge;
  };

  const getPriorityBadge = (priority: string) => {
    const normalized = priority?.toLowerCase() || "";
    const styles: Record<string, string> = {
      high: "text-[10px] font-medium uppercase tracking-wider border-rose-300 text-rose-700 bg-rose-50",
      medium:
        "text-[10px] font-medium uppercase tracking-wider border-amber-300 text-amber-700 bg-amber-50",
      low: "text-[10px] font-medium uppercase tracking-wider border-slate-300 text-slate-600 bg-slate-50",
    };
    return (
      <Badge
        className={
          styles[normalized] ||
          "text-[10px] font-medium uppercase tracking-wider border-slate-300 text-slate-600"
        }
        variant="outline"
      >
        {priority}
      </Badge>
    );
  };

  const handleView = (order: Order) => {
    setSelectedOrder(order);
    setViewDialogOpen(true);
  };

  const handleActionClick = (order: Order, action: "approved" | "rejected") => {
    setSelectedOrder(order);
    setActionType(action);
    setActionDialogOpen(true);
    if (action === "rejected") setRejectionReason("");
  };

  const handleConfirmAction = async () => {
    if (!selectedOrder || !actionType) return;

    if (actionType === "rejected" && !rejectionReason.trim()) {
      toast.error("Please provide a reason for rejection");
      return;
    }

    await handleUpdateStatus(
      selectedOrder,
      actionType,
      actionType === "rejected" ? rejectionReason.trim() : undefined,
    );

    setActionDialogOpen(false);
    setRejectionReason("");
    setSelectedOrder(null);
    setActionType(null);
  };

  async function handleUpdateStatus(
    order: Order,
    status: "approved" | "rejected",
    rejectionReason?: string,
  ) {
    try {
      const isServiceOrder = order.order_number.startsWith("SO");
      const table = isServiceOrder ? "service_orders" : "purchase_orders";

      const updatePayload: any = { status };

      if (status === "rejected" && rejectionReason) {
        updatePayload.rejection_reason = rejectionReason;
      }

      const { error } = await supabase
        .from(table)
        .update(updatePayload)
        .eq("id", order.id);

      if (error) {
        console.error("Error updating status:", error);
        toast.error("Failed to update status", {
          description:
            error.message || "An error occurred while updating the order.",
        });
        return;
      }

      const orderType = isServiceOrder ? "Service Order" : "Purchase Order";

      toast.success(
        status === "approved"
          ? `${orderType} approved successfully`
          : `${orderType} rejected successfully`,
        {
          description: `${orderType} ${order.order_number} has been ${status}.`,
        },
      );

      setOrderList((prev) =>
        prev.map((o) =>
          o.id === order.id
            ? {
                ...o,
                status,
                ...(status === "rejected" && {
                  rejection_reason: rejectionReason,
                }),
              }
            : o,
        ),
      );
    } catch (err) {
      console.error("Unexpected error:", err);
      toast.error("Unexpected error occurred");
    }
  }

  const stats = useMemo(
    () => [
      {
        title: "Total Orders",
        value: orderList.length,
        icon: FileText,
        primary: true,
      },
      {
        title: "For Approval",
        value: orderList.filter((r) => r.status === "for approval").length,
        icon: Clock,
        color: "text-amber-700",
        bgColor: "bg-amber-50 border-amber-200",
      },
      {
        title: "Approved",
        value: orderList.filter((r) => r.status === "approved").length,
        icon: CheckCircle,
        color: "text-emerald-700",
        bgColor: "bg-emerald-50 border-emerald-200",
      },
      {
        title: "Rejected",
        value: orderList.filter((r) => r.status === "rejected").length,
        icon: XCircle,
        color: "text-rose-700",
        bgColor: "bg-rose-50 border-rose-200",
      },
    ],
    [orderList],
  );

  const columns: Column<Order>[] = [
    {
      key: "order_number",
      header: "Order #",
      width: "w-[130px]",
      render: (row) => (
        <span className="font-mono text-xs font-medium text-slate-900 tabular-nums">
          {row.order_number}
        </span>
      ),
    },
    {
      key: "title",
      header: "Title",
      width: "min-w-[180px]",
      render: (row) => (
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium text-slate-900 line-clamp-1">
            {row.title}
          </span>
          <span className="text-[10px] text-slate-400">
            {row.service_category}
          </span>
        </div>
      ),
    },
    {
      key: "company",
      header: "Company / Dept",
      width: "w-[160px]",
      render: (row) => (
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium text-slate-900">
            {row.company}
          </span>
          <span className="text-[10px] text-slate-400">{row.department}</span>
        </div>
      ),
    },
    {
      key: "priority_level",
      header: "Priority",
      width: "w-[90px]",
      render: (row) => getPriorityBadge(row.priority_level),
    },
    {
      key: "status",
      header: "Status",
      width: "w-[110px]",
      render: (row) => getStatusBadge(row.status, row.rejection_reason),
    },
    {
      key: "preferred_date",
      header: "Preferred Date",
      sortable: true,
      width: "w-[120px]",
      render: (row) => (
        <span className="text-xs text-slate-600 tabular-nums">
          {new Date(row.preferred_date).toLocaleDateString("en-PH", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </span>
      ),
    },
  ];

  const filterOptions = [
    { value: "for approval", label: "For Approval" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
  ];

  const getUnitName = (unitId: string) => {
    const unit = units?.find((u) => u.unit_id === unitId);
    return unit?.name || unitId;
  };

  function mapOrderToRequest(order: Order): Request {
    return {
      id: order.id,
      request_number: order.order_number,
      title: order.title,
      description: order.description,
      service_category: order.service_category,
      priority_level: order.priority_level,
      company: order.company,
      department: order.department,
      preferred_date: order.preferred_date,
      expected_completion: order.expected_completion,
      supporting_documents: [...order.supporting_documents],
      vehicle: order.vehicle,
      preferred_vendor: order.preferred_vendor,
      contact_person: order.contact_person,
      required_by: order.required_by,
      payment_method: order.payment_method,
      items: order.items.map((i) => ({ ...i })),
      status: order.status,
      requested_by: order.requested_by,
    };
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8 pb-6 border-b border-slate-200">
        <div className="p-2.5 bg-white border border-slate-200 rounded-md shadow-sm">
          <FileText className="h-5 w-5 text-slate-700" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Service & Purchase Orders
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Review and manage incoming service and purchase orders
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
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
      <DataTableCard<Order>
        data={orderList}
        columns={columns}
        keyExtractor={(row) => row.id}
        title="All Service & Purchase Orders"
        subtitle="Manage and track all incoming orders"
        searchPlaceholder="Search orders..."
        searchable
        searchKeys={[
          "order_number",
          "title",
          "service_category",
          "company",
          "department",
        ]}
        filterable
        filterKey="status"
        filterOptions={filterOptions}
        pagination
        defaultPageSize={10}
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
            {row.status === "for approval" && (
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
                  Order Details
                </DialogTitle>
                <DialogDescription className="text-sm text-slate-500 mt-1.5 flex items-center gap-2">
                  <span className="font-mono text-slate-700 font-medium tabular-nums">
                    {selectedOrder?.order_number}
                  </span>
                </DialogDescription>
              </div>
              <div className="shrink-0 flex items-center gap-2">
                {selectedOrder &&
                  getStatusBadge(
                    selectedOrder.status,
                    selectedOrder.rejection_reason,
                  )}
                {selectedOrder && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePrint}
                    className="h-7 px-2.5 text-[11px] border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
                  >
                    <Printer className="mr-1.5 h-3.5 w-3.5" />
                    Print
                  </Button>
                )}
              </div>
            </div>

            {selectedOrder?.status === "rejected" &&
              selectedOrder.rejection_reason?.trim() && (
                <div className="mt-4 rounded-md border border-rose-200 bg-rose-50 p-4">
                  <p className="text-xs font-medium text-rose-700 uppercase tracking-wider">
                    Rejection Reason
                  </p>
                  <p className="mt-1 text-sm text-rose-700 leading-relaxed">
                    {selectedOrder.rejection_reason}
                  </p>
                </div>
              )}
          </DialogHeader>

          {selectedOrder && (
            <div className="hidden">
              <div ref={contentRef}>
                <PrintServiceOrder
                  request={mapOrderToRequest(selectedOrder)}
                  formatCurrency={formatCurrency}
                  serviceOrderNumber={selectedOrder.order_number}
                  units={units}
                />
              </div>
            </div>
          )}

          {selectedOrder && (
            <div className="p-6 space-y-5 overflow-y-auto flex-1 bg-slate-50">
              {/* Title & Description */}
              <div className="bg-white p-5 rounded-md border border-slate-200 space-y-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  {selectedOrder.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {selectedOrder.description}
                </p>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200">
                  <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                    <Building2 className="h-4 w-4 text-slate-700" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                      Company
                    </p>
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {selectedOrder.company}
                    </p>
                    <p className="text-xs text-slate-400">
                      {selectedOrder.department}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200">
                  <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                    <User className="h-4 w-4 text-slate-700" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                      Requested By
                    </p>
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {selectedOrder.requested_by}
                    </p>
                    {selectedOrder.order_prepared_by && (
                      <p className="text-xs text-slate-400">
                        Prepared by: {selectedOrder.order_prepared_by}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200">
                  <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                    <Calendar className="h-4 w-4 text-slate-700" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                      Preferred Date
                    </p>
                    <p className="text-sm font-medium text-slate-900">
                      {new Date(
                        selectedOrder.preferred_date,
                      ).toLocaleDateString("en-PH", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                    <p className="text-xs text-slate-400">
                      Expected:{" "}
                      {new Date(
                        selectedOrder.expected_completion,
                      ).toLocaleDateString("en-PH", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200">
                  <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                    <Package className="h-4 w-4 text-slate-700" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                      Service Category
                    </p>
                    <p className="text-sm font-medium text-slate-900">
                      {selectedOrder.service_category}
                    </p>
                    <div className="mt-1">
                      {getPriorityBadge(selectedOrder.priority_level)}
                    </div>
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
                      {selectedOrder.payment_method}
                    </p>
                    <p className="text-xs text-slate-400">
                      Required by:{" "}
                      {new Date(selectedOrder.required_by).toLocaleDateString(
                        "en-PH",
                        {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        },
                      )}
                    </p>
                  </div>
                </div>

                {selectedOrder.vehicle?.plate_number && (
                  <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200">
                    <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                      <Truck className="h-4 w-4 text-slate-700" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                        Vehicle
                      </p>
                      <p className="text-sm font-medium text-slate-900 font-mono tabular-nums">
                        {selectedOrder.vehicle.plate_number}
                      </p>
                      <p className="text-xs text-slate-400">
                        {selectedOrder.vehicle.car_type} •{" "}
                        {selectedOrder.vehicle.owners_first_name}{" "}
                        {selectedOrder.vehicle.owners_last_name}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Vendor Info */}
              <div className="border border-slate-200 rounded-md overflow-hidden bg-white">
                <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-slate-700" />
                  <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                    Vendor Information
                  </h4>
                </div>
                <div className="p-4 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                      Preferred Vendor
                    </p>
                    <p className="text-sm font-medium text-slate-900">
                      {selectedOrder.preferred_vendor || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                      Contact Person
                    </p>
                    <p className="text-sm font-medium text-slate-900">
                      {selectedOrder.contact_person || "—"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="border border-slate-200 rounded-md overflow-hidden bg-white">
                <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
                  <Package className="h-4 w-4 text-slate-700" />
                  <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                    Items ({selectedOrder.items.length})
                  </h4>
                </div>
                <div className="overflow-x-auto">
                  <Table className="border-collapse">
                    <TableHeader>
                      <TableRow className="bg-slate-50 border-b border-slate-200 hover:bg-transparent">
                        <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200">
                          Item
                        </TableHead>
                        <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 text-center">
                          Qty
                        </TableHead>
                        <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 text-right">
                          Unit Price
                        </TableHead>
                        <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider text-right">
                          Total
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedOrder.items.map((item, index) => {
                        const qty = parseFloat(item.quantity) || 0;
                        const price = parseFloat(item.unitPrice) || 0;
                        const total = qty * price;
                        return (
                          <TableRow
                            key={index}
                            className={cn(
                              "border-b border-slate-100 last:border-0",
                              index % 2 === 0 ? "bg-white" : "bg-slate-50/70",
                            )}
                          >
                            <TableCell className="px-3 py-1.5 border-r border-slate-100">
                              <div className="flex flex-col gap-0.5">
                                <span className="text-xs font-medium text-slate-900">
                                  {item.name}
                                </span>
                                <span className="text-[10px] text-slate-400">
                                  {item.description}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="px-3 py-1.5 text-center border-r border-slate-100">
                              <span className="text-xs font-medium text-slate-700 tabular-nums">
                                {item.quantity}
                              </span>
                            </TableCell>
                            <TableCell className="px-3 py-1.5 text-right font-mono text-xs text-slate-700 tabular-nums border-r border-slate-100">
                              {formatCurrency(price)} / {getUnitName(item.unit)}
                            </TableCell>
                            <TableCell className="px-3 py-1.5 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums">
                              {formatCurrency(total)}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
                <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Total Amount
                    </span>
                    <span className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
                      {formatCurrency(calculateTotal(selectedOrder.items))}
                    </span>
                  </div>
                </div>
              </div>

              {/* Journal Entries */}
              {selectedOrder.journal_entries &&
                selectedOrder.journal_entries.length > 0 && (
                  <div className="border border-slate-200 rounded-md overflow-hidden bg-white">
                    <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-slate-700" />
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
                            <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 text-right">
                              Debit
                            </TableHead>
                            <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider text-right">
                              Credit
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {selectedOrder.journal_entries.map((entry, index) => (
                            <TableRow
                              key={index}
                              className={cn(
                                "border-b border-slate-100 last:border-0",
                                index % 2 === 0 ? "bg-white" : "bg-slate-50/70",
                              )}
                            >
                              <TableCell className="px-3 py-1.5 text-xs font-medium text-slate-900 capitalize border-r border-slate-100">
                                {(entry.accountTitle || "Unknown").replace(
                                  /-/g,
                                  " ",
                                )}
                              </TableCell>
                              <TableCell className="px-3 py-1.5 text-right font-mono text-xs border-r border-slate-100">
                                {entry.entryType === "debit" ? (
                                  <span className="text-emerald-700 font-semibold tabular-nums">
                                    {formatCurrency(entry.amount)}
                                  </span>
                                ) : (
                                  <span className="text-slate-300">—</span>
                                )}
                              </TableCell>
                              <TableCell className="px-3 py-1.5 text-right font-mono text-xs">
                                {entry.entryType === "credit" ? (
                                  <span className="text-rose-700 font-semibold tabular-nums">
                                    {formatCurrency(entry.amount)}
                                  </span>
                                ) : (
                                  <span className="text-slate-300">—</span>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}

              {/* Supporting Documents */}
              {selectedOrder.supporting_documents.length > 0 && (
                <div className="border border-slate-200 rounded-md overflow-hidden bg-white">
                  <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-700" />
                    <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                      Supporting Documents
                    </h4>
                  </div>
                  <div className="p-4 flex flex-wrap gap-2">
                    {selectedOrder.supporting_documents.map((doc, index) => (
                      <a
                        key={index}
                        href={doc}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-slate-200 bg-white text-slate-700 text-xs hover:border-slate-300 hover:bg-slate-50 transition-all duration-200"
                      >
                        <FileText className="h-3.5 w-3.5 text-slate-500" />
                        Document {index + 1}
                      </a>
                    ))}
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
            {selectedOrder?.status === "for approval" && (
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    setViewDialogOpen(false);
                    handleActionClick(selectedOrder, "rejected");
                  }}
                  className="border-rose-200 text-rose-700 hover:bg-rose-50 hover:border-rose-300 transition-all duration-200"
                >
                  <X className="h-4 w-4 mr-2" />
                  Reject
                </Button>
                <Button
                  onClick={() => {
                    setViewDialogOpen(false);
                    handleActionClick(selectedOrder, "approved");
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
              {actionType === "approved" ? "Approve Order" : "Reject Order"}
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-500">
              Are you sure you want to{" "}
              {actionType === "approved" ? "approve" : "reject"}{" "}
              <span className="font-medium text-slate-900 font-mono tabular-nums">
                {selectedOrder?.order_number}
              </span>
              ?
            </DialogDescription>
          </DialogHeader>

          {actionType === "rejected" && (
            <div className="space-y-2 py-2">
              <Label
                htmlFor="rejectionReason"
                className="text-xs font-medium text-slate-700 uppercase tracking-wider"
              >
                Reason for Rejection <span className="text-rose-500">*</span>
              </Label>
              <Textarea
                id="rejectionReason"
                placeholder="Enter reason for rejecting this order..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="min-h-[100px] resize-y border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800"
              />
              <p className="text-xs text-slate-400">
                This reason will be visible to the requester.
              </p>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setActionDialogOpen(false);
                setRejectionReason("");
              }}
              className="border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmAction}
              disabled={actionType === "rejected" && !rejectionReason.trim()}
              className={
                actionType === "approved"
                  ? "bg-emerald-700 hover:bg-emerald-800 text-white transition-all duration-200"
                  : "bg-rose-700 hover:bg-rose-800 text-white transition-all duration-200"
              }
            >
              {actionType === "approved" ? "Approve" : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
