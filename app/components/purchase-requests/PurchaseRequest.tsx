"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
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
  ExternalLink,
} from "lucide-react";
import { DataTableCard, Column } from "@/app/components/cards/DataTableCard";
import {
  Item,
  priorityConfig,
  PurchaseRequestPageProps,
  Request,
} from "@/lib/interfaces";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function PurchaseRequest({
  requests,
  module,
}: PurchaseRequestPageProps) {
  const router = useRouter();
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  const getStatusBadge = (
    status: Request["status"],
    rejectionReason?: string,
  ) => {
    const styles: Record<string, string> = {
      submitted:
        "text-[10px] font-medium uppercase tracking-wider border-amber-300 text-amber-700 bg-amber-50",
      "for review":
        "text-[10px] font-medium uppercase tracking-wider border-amber-300 text-amber-700 bg-amber-50",
      approved:
        "text-[10px] font-medium uppercase tracking-wider border-emerald-300 text-emerald-700 bg-emerald-50",
      rejected:
        "text-[10px] font-medium uppercase tracking-wider border-rose-300 text-rose-700 bg-rose-50",
    };

    const badge = (
      <Badge
        className={
          styles[status] ||
          "text-[10px] font-medium uppercase tracking-wider border-slate-300 text-slate-600"
        }
        variant="outline"
      >
        {status}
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

  const getPriorityBadge = (priority: keyof typeof priorityConfig) => {
    const config = priorityConfig[priority];
    return (
      <Badge
        variant="outline"
        className={`text-[10px] font-medium uppercase tracking-wider border ${config.borderColor} ${config.color} ${config.bgColor}`}
      >
        {priority}
      </Badge>
    );
  };

  const handleView = (request: Request) => {
    setSelectedRequest(request);
    setViewDialogOpen(true);
  };

  const stats = [
    {
      title: "Total Requests",
      value: requests.length,
      icon: FileText,
      primary: true,
    },
    {
      title: "Submitted",
      value: requests.filter(
        (r) => r.status === "submitted" || r.status === "for review",
      ).length,
      icon: Clock,
      color: "text-amber-700",
      bgColor: "bg-amber-50 border-amber-200",
    },
    {
      title: "Approved",
      value: requests.filter((r) => r.status === "approved").length,
      icon: CheckCircle,
      color: "text-emerald-700",
      bgColor: "bg-emerald-50 border-emerald-200",
    },
    {
      title: "Rejected",
      value: requests.filter((r) => r.status === "rejected").length,
      icon: XCircle,
      color: "text-rose-700",
      bgColor: "bg-rose-50 border-rose-200",
    },
  ];

  const columns: Column<Request>[] = [
    {
      key: "request_number",
      header: "Request ID",
      width: "w-[140px]",
      render: (row) => (
        <span className="font-mono text-xs font-medium text-slate-900 tabular-nums">
          {row.request_number}
        </span>
      ),
    },
    {
      key: "title",
      header: "Request Title",
      width: "min-w-[200px]",
      render: (row) => (
        <span className="text-xs font-medium text-slate-900 line-clamp-1">
          {row.title}
        </span>
      ),
    },
    {
      key: "service_category",
      header: "Purchase Type",
      width: "w-[180px]",
    },
    {
      key: "requestor",
      header: "Requestor",
      width: "w-[160px]",
      render: (row) => (
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium text-slate-900 line-clamp-1">
            {row.requested_by}
          </span>
          <span className="text-[10px] text-slate-400">{row.department}</span>
        </div>
      ),
    },

    {
      key: "priority",
      header: "Priority",
      width: "w-[100px]",
      render: (row) => getPriorityBadge(row.priority_level),
    },
    {
      key: "status",
      header: "Status",
      width: "w-[120px]",
      render: (row) => getStatusBadge(row.status, row.rejection_reason),
    },
  ];

  const filterOptions = [
    { value: "submitted", label: "Submitted" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
  ];

  const calculateTotal = (items: Item[]): number => {
    return items.reduce((sum, item) => {
      const qty = parseFloat(item.quantity) || 0;
      const price = parseFloat(item.unitPrice) || 0;
      return sum + qty * price;
    }, 0);
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-PH", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const formatCurrency = (amount: number) =>
    `₱${amount.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8 pb-6 border-b border-slate-200">
        <div className="p-2.5 bg-white border border-slate-200 rounded-md shadow-sm">
          <FileText className="h-5 w-5 text-slate-700" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Purchase Requests
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage and track all purchase requests
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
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

                    <p
                      className={`text-xl font-semibold tabular-nums leading-tight ${stat.color}`}
                    >
                      {stat.value}
                    </p>
                  </div>

                  <div className="p-1.5 bg-slate-800 border border-slate-700 rounded-md">
                    <FileText className="h-4 w-4 text-slate-300" />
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
      <DataTableCard
        data={requests}
        columns={columns}
        keyExtractor={(row) => row.id}
        title="All Purchase Requests"
        subtitle="View and manage your purchase requests"
        searchPlaceholder="Search requests..."
        searchable
        searchKeys={[
          "id",
          "title",
          "service_category",
          "requested_by",
          "department",
          "preferred_vendor",
        ]}
        filterable
        filterKey="status"
        filterOptions={filterOptions}
        pagination
        defaultPageSize={10}
        headerActions={
          <Button
            className="bg-slate-900 hover:bg-slate-800 text-white shadow-sm transition-all duration-200"
            onClick={() =>
              router.push(`/home/${module}/purchase-requests/create-pr`)
            }
          >
            <Plus className="mr-2 h-4 w-4" />
            Create Purchase Request
          </Button>
        }
        actions={(row) => (
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleView(row)}
            className="h-7 px-2.5 text-[11px] font-medium border-slate-200 text-slate-700 hover:text-slate-900 hover:border-slate-300 hover:bg-slate-50 transition-all duration-200"
          >
            <Eye className="h-3.5 w-3.5 mr-1" />
            View
          </Button>
        )}
      />

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[85vh] p-0 gap-0 flex flex-col overflow-hidden border border-slate-200 rounded-md shadow-sm">
          {/* Fixed Header */}
          <DialogHeader className="px-6 py-4 border-b border-slate-200 bg-white shrink-0">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <DialogTitle className="text-lg font-semibold text-slate-900 tracking-tight truncate">
                  Purchase Request Details
                </DialogTitle>
                <DialogDescription className="text-sm text-slate-500 mt-1 flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-slate-800 font-medium tabular-nums">
                    {selectedRequest?.request_number}
                  </span>
                  {selectedRequest?.company && (
                    <>
                      <span className="text-slate-300 hidden sm:inline">•</span>
                      <span className="truncate">
                        {selectedRequest.company}
                      </span>
                    </>
                  )}
                </DialogDescription>
              </div>

              {selectedRequest && (
                <div className="shrink-0 flex items-center gap-2">
                  {getStatusBadge(
                    selectedRequest.status,
                    selectedRequest.rejection_reason,
                  )}
                  {selectedRequest.priority_level && (
                    <Badge
                      variant="outline"
                      className="text-[10px] font-medium uppercase tracking-wider border-slate-300 text-slate-600"
                    >
                      {selectedRequest.priority_level}
                    </Badge>
                  )}
                </div>
              )}
            </div>

            {selectedRequest?.status === "rejected" &&
              selectedRequest.rejection_reason?.trim() && (
                <div className="mt-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5">
                  <p className="text-[10px] font-medium text-rose-700 uppercase tracking-wider">
                    Rejection Reason
                  </p>
                  <p className="mt-1 text-sm text-rose-700 leading-relaxed">
                    {selectedRequest.rejection_reason}
                  </p>
                </div>
              )}
          </DialogHeader>

          {/* Scrollable Body */}
          {selectedRequest ? (
            <div className="flex-1 overflow-y-auto min-h-0 bg-gray-100">
              <div className="space-y-5 p-5">
                {/* Title & Description */}
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {selectedRequest.title}
                  </h3>
                  {selectedRequest.description && (
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {selectedRequest.description}
                    </p>
                  )}
                </div>

                {/* Info grid — flat rows */}
                <div className="rounded-md border border-slate-200 bg-white overflow-hidden">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0">
                    {[
                      {
                        label: "Request Number",
                        value: selectedRequest.request_number,
                        mono: true,
                      },
                      {
                        label: "Category",
                        value: selectedRequest.service_category || "—",
                      },
                      {
                        label: "Priority",
                        value: selectedRequest.priority_level || "—",
                      },
                      {
                        label: "Company",
                        value: selectedRequest.company || "—",
                      },
                      {
                        label: "Department",
                        value: selectedRequest.department || "—",
                      },
                      {
                        label: "Total Amount",
                        value: formatCurrency(
                          calculateTotal(selectedRequest.items),
                        ),
                        mono: true,
                        emphasis: true,
                      },
                      {
                        label: "Requested By",
                        value: selectedRequest.requested_by || "—",
                      },
                      {
                        label: "Preferred Date",
                        value: selectedRequest.preferred_date
                          ? formatDate(selectedRequest.preferred_date)
                          : "—",
                      },
                      {
                        label: "Required By",
                        value: selectedRequest.required_by
                          ? formatDate(selectedRequest.required_by)
                          : "—",
                      },
                      {
                        label: "Expected Completion",
                        value: selectedRequest.expected_completion
                          ? formatDate(selectedRequest.expected_completion)
                          : "—",
                      },
                      {
                        label: "Payment Method",
                        value: selectedRequest.payment_method || "—",
                      },
                      {
                        label: "Preferred Vendor",
                        value: selectedRequest.preferred_vendor || "—",
                      },
                      {
                        label: "Contact Person",
                        value: selectedRequest.contact_person || "—",
                      },
                    ]
                      .filter(
                        (item) =>
                          item.value !== "—" ||
                          [
                            "Total Amount",
                            "Request Number",
                            "Category",
                            "Company",
                          ].includes(item.label),
                      )
                      .map((item) => (
                        <div
                          key={item.label}
                          className="px-4 py-3 border-b border-slate-100 last:border-b-0 sm:border-r sm:odd:border-r sm:even:border-r-0 lg:[&:nth-child(3n)]:border-r-0"
                        >
                          <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                            {item.label}
                          </p>
                          <p
                            className={cn(
                              "mt-0.5 text-sm truncate",
                              item.emphasis
                                ? "font-semibold text-slate-900"
                                : "font-medium text-slate-900",
                              item.mono && "font-mono tabular-nums",
                            )}
                          >
                            {item.value}
                          </p>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Vehicle — compact */}
                {selectedRequest.vehicle?.plate_number && (
                  <div>
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-900">
                      Vehicle Information
                    </h4>
                    <div className="rounded-md border border-slate-200 bg-white grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
                      <div className="px-4 py-3">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                          Plate Number
                        </p>
                        <p className="mt-0.5 font-mono text-sm font-medium text-slate-900 tabular-nums uppercase">
                          {selectedRequest.vehicle.plate_number}
                        </p>
                      </div>
                      <div className="px-4 py-3">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                          Type
                        </p>
                        <p className="mt-0.5 text-sm font-medium text-slate-900 capitalize">
                          {selectedRequest.vehicle.car_type}
                        </p>
                      </div>
                      <div className="px-4 py-3">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                          Owner
                        </p>
                        <p className="mt-0.5 text-sm font-medium text-slate-900">
                          {selectedRequest.vehicle.owners_first_name}{" "}
                          {selectedRequest.vehicle.owners_last_name}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Items Table — Excel style */}
                {selectedRequest.items && selectedRequest.items.length > 0 && (
                  <div>
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-900">
                      Request Items ({selectedRequest.items.length})
                    </h4>
                    <div className="overflow-hidden rounded-md border border-slate-200">
                      <Table className="border-collapse">
                        <TableHeader>
                          <TableRow className="bg-slate-100 border-b border-slate-300 hover:bg-transparent">
                            <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200">
                              Item
                            </TableHead>
                            <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 hidden md:table-cell">
                              Description
                            </TableHead>
                            <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 text-center w-20">
                              Qty
                            </TableHead>
                            <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 text-right w-28">
                              Unit Price
                            </TableHead>
                            <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider text-right w-28">
                              Total
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {selectedRequest.items.map((item, idx) => {
                            const qty = Number(item.quantity) || 0;
                            const price = Number(item.unitPrice) || 0;
                            const total = qty * price;
                            return (
                              <TableRow
                                key={idx}
                                className={cn(
                                  "border-b border-slate-100 last:border-0",
                                  idx % 2 === 0 ? "bg-white" : "bg-slate-50/70",
                                )}
                              >
                                <TableCell className="px-3 py-1.5 border-r border-slate-100">
                                  <span className="text-xs font-medium text-slate-900">
                                    {item.name}
                                  </span>
                                </TableCell>
                                <TableCell className="px-3 py-1.5 border-r border-slate-100 hidden md:table-cell">
                                  <span className="text-xs text-slate-600 line-clamp-1">
                                    {item.description || "—"}
                                  </span>
                                </TableCell>
                                <TableCell className="px-3 py-1.5 text-center border-r border-slate-100">
                                  <span className="text-xs font-medium text-slate-700 tabular-nums">
                                    {item.quantity}
                                  </span>
                                </TableCell>
                                <TableCell className="px-3 py-1.5 text-right font-mono text-xs tabular-nums text-slate-600 border-r border-slate-100">
                                  {formatCurrency(price)}
                                </TableCell>
                                <TableCell className="px-3 py-1.5 text-right font-mono text-xs font-semibold tabular-nums text-slate-900">
                                  {formatCurrency(total)}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                    <div className="mt-2 flex justify-end">
                      <div className="flex items-center gap-3 rounded-md border border-slate-200 bg-white px-3 py-2">
                        <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                          Total Amount
                        </span>
                        <span className="text-base font-semibold tabular-nums text-slate-900 font-mono">
                          {formatCurrency(
                            calculateTotal(selectedRequest.items),
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Supporting Documents */}
                {selectedRequest.supporting_documents &&
                  selectedRequest.supporting_documents.length > 0 && (
                    <div>
                      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-900">
                        Supporting Documents
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedRequest.supporting_documents.map(
                          (doc, idx) => (
                            <a
                              key={idx}
                              href={doc}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:border-slate-300 hover:bg-slate-50 transition-all duration-200"
                            >
                              <FileText className="h-3.5 w-3.5 text-slate-500" />
                              <span className="truncate max-w-[180px]">
                                Document {idx + 1}
                              </span>
                              <ExternalLink className="h-3 w-3 text-slate-400" />
                            </a>
                          ),
                        )}
                      </div>
                    </div>
                  )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center p-6 bg-slate-50">
              <p className="text-sm text-slate-500">No request selected</p>
            </div>
          )}

          {/* Fixed Footer */}
          <DialogFooter className="px-6 py-3 border-t border-slate-200 bg-white shrink-0">
            <Button
              variant="outline"
              onClick={() => setViewDialogOpen(false)}
              className="h-9 border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200 w-full sm:w-auto"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
