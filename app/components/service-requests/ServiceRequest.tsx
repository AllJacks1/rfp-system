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
  Package,
  AlertCircle,
  User,
  Building2,
  Calendar,
  CreditCard,
  Truck,
  ClipboardList,
} from "lucide-react";
import { DataTableCard, Column } from "@/app/components/cards/DataTableCard";
import {
  priorityConfig,
  Request,
  ServiceRequestPageProps,
  statusConfig,
} from "@/lib/interfaces";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function ServiceRequest({
  requests,
  module,
}: ServiceRequestPageProps) {
  const router = useRouter();
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  const getStatusBadge = (
    status: keyof typeof statusConfig,
    rejectionReason?: string,
  ) => {
    const config = statusConfig[status];

    const badge = (
      <Badge
        variant="outline"
        className={`text-[10px] font-medium uppercase tracking-wider border ${config.borderColor} ${config.color} ${config.bgColor}`}
      >
        {config.label}
      </Badge>
    );

    if (status === "rejected" && rejectionReason?.trim()) {
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>{badge}</TooltipTrigger>
            <TooltipContent className="max-w-xs text-left border border-slate-200 bg-white text-slate-900 shadow-sm">
              <p className="text-xs font-medium text-slate-900">
                Rejection Reason
              </p>
              <p className="mt-1 text-xs text-slate-600">{rejectionReason}</p>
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

  const totalCount = requests.length;
  const submittedCount = requests.filter(
    (r) => r.status === "submitted",
  ).length;
  const approvedCount = requests.filter((r) => r.status === "approved").length;
  const rejectedCount = requests.filter((r) => r.status === "rejected").length;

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
    { key: "service_category", header: "Service Type", width: "w-[160px]" },
    {
      key: "requestor",
      header: "Requestor",
      width: "w-[140px]",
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
      width: "w-[110px]",
      render: (row) => getStatusBadge(row.status, row.rejection_reason),
    },
  ];

  const filterOptions = [
    { value: "submitted", label: "Submitted" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
  ];

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
    }).format(value);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      {/* Page Header — design-system pattern */}
      <div className="flex items-center gap-3 mb-8 pb-6 border-b border-slate-200">
        <div className="p-2.5 bg-white border border-slate-200 rounded-md shadow-sm">
          <ClipboardList className="h-5 w-5 text-slate-700" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Service Requests
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage and track all your service requests in one place
          </p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {/* Primary KPI — dark */}
        <Card className="border border-slate-200 shadow-sm bg-slate-900 text-white rounded-md">
          <CardContent className="px-4 py-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide mb-0.5">
                  Total Requests
                </p>
                <p className="text-xl font-semibold text-white tabular-nums leading-tight">
                  {totalCount}
                </p>
              </div>
              <div className="p-1.5 bg-slate-800 border border-slate-700 rounded-md">
                <FileText className="h-4 w-4 text-slate-300" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submitted */}
        <Card className="border border-slate-200 shadow-sm bg-white rounded-md hover:shadow-md hover:border-slate-300 hover:translate-y-[-1px] transition-all duration-200">
          <CardContent className="px-4 py-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide mb-0.5">
                  Submitted
                </p>
                <p className="text-xl font-semibold tabular-nums leading-tight text-amber-700">
                  {submittedCount}
                </p>
              </div>
              <div className="rounded-md border border-amber-200 bg-amber-50 p-1.5">
                <Clock className="h-4 w-4 text-amber-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Approved */}
        <Card className="border border-slate-200 shadow-sm bg-white rounded-md hover:shadow-md hover:border-slate-300 hover:translate-y-[-1px] transition-all duration-200">
          <CardContent className="px-4 py-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide mb-0.5">
                  Approved
                </p>
                <p className="text-xl font-semibold tabular-nums leading-tight text-emerald-700">
                  {approvedCount}
                </p>
              </div>
              <div className="rounded-md border border-emerald-200 bg-emerald-50 p-1.5">
                <CheckCircle className="h-4 w-4 text-emerald-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Rejected */}
        <Card className="border border-slate-200 shadow-sm bg-white rounded-md hover:shadow-md hover:border-slate-300 hover:translate-y-[-1px] transition-all duration-200">
          <CardContent className="px-4 py-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide mb-0.5">
                  Rejected
                </p>
                <p className="text-xl font-semibold tabular-nums leading-tight text-rose-700">
                  {rejectedCount}
                </p>
              </div>
              <div className="rounded-md border border-rose-200 bg-rose-50 p-1.5">
                <XCircle className="h-4 w-4 text-rose-700" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Data Table */}
      <DataTableCard
        data={requests}
        columns={columns}
        keyExtractor={(row) => row.id}
        title="All Service Requests"
        subtitle="View and manage your service requests"
        searchPlaceholder="Search requests..."
        searchable
        searchKeys={[
          "id",
          "title",
          "service_category",
          "requested_by",
          "department",
        ]}
        filterable
        filterKey="status"
        filterOptions={filterOptions}
        pagination
        defaultPageSize={10}
        headerActions={
          <Button
            className="bg-slate-900 text-white hover:bg-slate-800"
            onClick={() =>
              router.push(`/home/${module}/service-requests/create-sr`)
            }
          >
            <Plus className="mr-2 h-4 w-4" />
            Create Service Request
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
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-3xl max-h-[85vh]">
          <DialogHeader className="border-b border-slate-200 bg-white px-6 py-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <DialogTitle className="text-xl font-semibold text-slate-900 tracking-tight truncate">
                  Service Request Details
                </DialogTitle>
                <DialogDescription className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                  <span className="font-mono font-medium text-slate-800">
                    {selectedRequest?.request_number}
                  </span>
                  <span className="hidden text-slate-300 sm:inline">•</span>
                  <span className="truncate">
                    View complete request information
                  </span>
                </DialogDescription>
              </div>

              {selectedRequest && (
                <div className="shrink-0">
                  {getStatusBadge(
                    selectedRequest.status,
                    selectedRequest.rejection_reason,
                  )}
                </div>
              )}
            </div>

            {selectedRequest?.status === "rejected" &&
              selectedRequest.rejection_reason?.trim() && (
                <div className="mt-4 rounded-md border border-rose-200 bg-rose-50 p-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-rose-700">
                    Rejection Reason
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-rose-700">
                    {selectedRequest.rejection_reason}
                  </p>
                </div>
              )}
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-6 overflow-y-auto p-6">
              {/* Title & Description */}
              <div className="rounded-md border border-slate-200 bg-slate-50 p-5">
                <h3 className="text-base font-semibold text-slate-900">
                  {selectedRequest.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {selectedRequest.description}
                </p>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  {
                    label: "Service Category",
                    value: selectedRequest.service_category,
                    icon: Package,
                    neutral: true,
                  },
                  {
                    label: "Priority Level",
                    value: null,
                    icon: AlertCircle,
                    render: () =>
                      getPriorityBadge(selectedRequest.priority_level),
                    neutral: true,
                  },
                  {
                    label: "Requested By",
                    value: selectedRequest.requested_by,
                    icon: User,
                    neutral: true,
                  },
                  {
                    label: "Department",
                    value: selectedRequest.department,
                    icon: Building2,
                    neutral: true,
                  },
                  {
                    label: "Company",
                    value: selectedRequest.company,
                    icon: Building2,
                    neutral: true,
                  },
                  {
                    label: "Payment Method",
                    value: selectedRequest.payment_method,
                    icon: CreditCard,
                    neutral: true,
                  },
                  {
                    label: "Preferred Date",
                    value: new Date(
                      selectedRequest.preferred_date,
                    ).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    }),
                    icon: Calendar,
                    neutral: true,
                  },
                  {
                    label: "Required By",
                    value: new Date(
                      selectedRequest.required_by,
                    ).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    }),
                    icon: Clock,
                    neutral: true,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-start gap-3 rounded-md border border-slate-200 bg-white p-3 transition-colors duration-200 hover:border-slate-300"
                  >
                    <div className="shrink-0 rounded-md border border-slate-200 bg-slate-100 p-2">
                      <item.icon className="h-4 w-4 text-slate-700" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                        {item.label}
                      </p>
                      {item.render ? (
                        <div className="mt-1">{item.render()}</div>
                      ) : (
                        <p className="mt-0.5 truncate text-sm font-medium text-slate-900">
                          {item.value}
                        </p>
                      )}
                    </div>
                  </div>
                ))}

                {/* Expected Completion — full width */}
                <div className="flex items-start gap-3 rounded-md border border-slate-200 bg-white p-3 transition-colors duration-200 hover:border-slate-300 sm:col-span-2">
                  <div className="shrink-0 rounded-md border border-slate-200 bg-slate-100 p-2">
                    <CheckCircle className="h-4 w-4 text-slate-700" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                      Expected Completion
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-slate-900">
                      {new Date(
                        selectedRequest.expected_completion,
                      ).toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Vendor Information */}
              {(selectedRequest.preferred_vendor ||
                selectedRequest.contact_person) && (
                <div className="rounded-md border border-slate-200 bg-white p-5">
                  <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-900">
                    <div className="rounded-md border border-slate-200 bg-slate-100 p-1.5">
                      <Building2 className="h-4 w-4 text-slate-700" />
                    </div>
                    Vendor Information
                  </h4>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {selectedRequest.preferred_vendor && (
                      <div className="rounded-md border border-slate-100 bg-slate-50 p-3">
                        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                          Preferred Vendor
                        </p>
                        <p className="mt-1 text-sm font-medium text-slate-900">
                          {selectedRequest.preferred_vendor}
                        </p>
                      </div>
                    )}
                    {selectedRequest.contact_person && (
                      <div className="rounded-md border border-slate-100 bg-slate-50 p-3">
                        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                          Contact Person
                        </p>
                        <p className="mt-1 text-sm font-medium text-slate-900">
                          {selectedRequest.contact_person}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Vehicle Information */}
              {selectedRequest.vehicle?.plate_number && (
                <div className="rounded-md border border-slate-200 bg-white p-5">
                  <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-900">
                    <div className="rounded-md border border-slate-200 bg-slate-100 p-1.5">
                      <Truck className="h-4 w-4 text-slate-700" />
                    </div>
                    Vehicle Information
                  </h4>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-md border border-slate-100 bg-slate-50 p-3">
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                        Plate Number
                      </p>
                      <p className="mt-1 font-mono text-sm font-medium text-slate-900">
                        {selectedRequest.vehicle.plate_number}
                      </p>
                    </div>
                    <div className="rounded-md border border-slate-100 bg-slate-50 p-3">
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                        Vehicle Type
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-900">
                        {selectedRequest.vehicle.car_type}
                      </p>
                    </div>
                    <div className="rounded-md border border-slate-100 bg-slate-50 p-3">
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                        Owner
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-900">
                        {selectedRequest.vehicle.owners_first_name}{" "}
                        {selectedRequest.vehicle.owners_last_name}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Items Table */}
              {selectedRequest.items?.length > 0 && (
                <div>
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-900">
                    <div className="rounded-md border border-slate-200 bg-slate-100 p-1.5">
                      <Package className="h-4 w-4 text-slate-700" />
                    </div>
                    Requested Items ({selectedRequest.items.length})
                  </h4>
                  <div className="overflow-hidden rounded-md border border-slate-200">
                    <Table>
                      <TableHeader className="bg-slate-50">
                        <TableRow className="border-b border-slate-200 hover:bg-transparent">
                          <TableHead className="py-3 text-xs font-medium uppercase tracking-wider text-slate-500">
                            Item
                          </TableHead>
                          <TableHead className="w-24 py-3 text-center text-xs font-medium uppercase tracking-wider text-slate-500">
                            Qty
                          </TableHead>
                          <TableHead className="w-28 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                            Unit Price
                          </TableHead>
                          <TableHead className="w-28 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                            Total
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedRequest.items.map((item, index) => {
                          const qty = parseFloat(item.quantity) || 0;
                          const price = parseFloat(item.unitPrice) || 0;
                          const total = qty * price;
                          return (
                            <TableRow
                              key={index}
                              className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50"
                            >
                              <TableCell className="py-3">
                                <div className="flex flex-col">
                                  <span className="text-sm font-medium text-slate-900">
                                    {item.name}
                                  </span>
                                  <span className="text-xs text-slate-500 line-clamp-1">
                                    {item.description}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell className="py-3 text-center">
                                <span className="inline-flex items-center rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 tabular-nums">
                                  {item.quantity} {item.unit}
                                </span>
                              </TableCell>
                              <TableCell className="py-3 text-right font-mono text-sm tabular-nums text-slate-600">
                                {formatCurrency(price)}
                              </TableCell>
                              <TableCell className="py-3 text-right font-mono text-sm font-semibold tabular-nums text-slate-900">
                                {formatCurrency(total)}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                  <div className="mt-3 flex justify-end">
                    <div className="flex items-center gap-3 rounded-md border border-slate-200 bg-slate-50 px-4 py-2.5">
                      <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                        Total Estimated Cost
                      </span>
                      <span className="text-lg font-semibold tabular-nums text-slate-900 font-mono">
                        {formatCurrency(
                          selectedRequest.items.reduce((sum, item) => {
                            const qty = parseFloat(item.quantity) || 0;
                            const price = parseFloat(item.unitPrice) || 0;
                            return sum + qty * price;
                          }, 0),
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Supporting Documents */}
              {selectedRequest.supporting_documents?.length > 0 && (
                <div>
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-900">
                    <div className="rounded-md border border-slate-200 bg-slate-100 p-1.5">
                      <FileText className="h-4 w-4 text-slate-700" />
                    </div>
                    Supporting Documents
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedRequest.supporting_documents.map((doc, index) => (
                      <a
                        key={index}
                        href={doc}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                      >
                        <FileText className="h-4 w-4 text-slate-500" />
                        <span className="max-w-[200px] truncate">
                          {doc.split("/").pop()?.split("?")[0] ||
                            `Document ${index + 1}`}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="border-t border-slate-200 bg-white px-6 py-4">
            <Button
              variant="outline"
              onClick={() => setViewDialogOpen(false)}
              className="w-full border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 sm:w-auto"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
