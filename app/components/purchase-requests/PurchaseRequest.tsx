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
  Users,
  User,
  Building2,
  DollarSign,
  Package,
  AlertCircle,
  Building,
  Contact,
  Calendar,
  CreditCard,
  Car,
  ShoppingCart,
  Paperclip,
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
          <span className="text-[10px] text-slate-400">
            {row.department}
          </span>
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
        <DialogContent className="sm:max-w-3xl max-h-[90vh] p-0 gap-0 flex flex-col overflow-hidden border border-slate-200 rounded-md shadow-sm">
          <DialogHeader className="px-6 py-5 border-b border-slate-200 bg-white shrink-0">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <DialogTitle className="text-xl font-semibold text-slate-900 tracking-tight">
                  {selectedRequest?.title || "Purchase Request Details"}
                </DialogTitle>
                <DialogDescription className="text-sm text-slate-500 mt-1.5 flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-slate-700 font-medium tabular-nums">
                    {selectedRequest?.request_number}
                  </span>
                  <span className="text-slate-300 hidden sm:inline">•</span>
                  <span>{selectedRequest?.company}</span>
                </DialogDescription>
              </div>

              {selectedRequest && (
                <div className="shrink-0 flex items-center gap-2">
                  {getStatusBadge(
                    selectedRequest.status,
                    selectedRequest.rejection_reason,
                  )}
                  <Badge
                    variant="outline"
                    className="text-[10px] font-medium uppercase tracking-wider border-slate-300 text-slate-600"
                  >
                    {selectedRequest.priority_level}
                  </Badge>
                </div>
              )}
            </div>

            {selectedRequest?.status === "rejected" &&
              selectedRequest.rejection_reason?.trim() && (
                <div className="mt-4 rounded-md border border-rose-200 bg-rose-50 p-4">
                  <p className="text-xs font-medium text-rose-700 uppercase tracking-wider">
                    Rejection Reason
                  </p>
                  <p className="mt-1 text-sm text-rose-700 leading-relaxed">
                    {selectedRequest.rejection_reason}
                  </p>
                </div>
              )}
          </DialogHeader>

          {selectedRequest ? (
            <>
              <div className="p-6 space-y-6 overflow-y-auto flex-1 bg-slate-50">
                {/* Title & Description */}
                <div className="bg-white p-5 rounded-md border border-slate-200 space-y-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {selectedRequest.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {selectedRequest.description}
                  </p>
                </div>

                {/* Main Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {/* Request Number */}
                  <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200 hover:border-slate-300 transition-colors duration-200">
                    <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                      <FileText className="h-4 w-4 text-slate-700" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                        Request Number
                      </p>
                      <p className="text-sm font-medium text-slate-900 font-mono tabular-nums truncate">
                        {selectedRequest.request_number}
                      </p>
                    </div>
                  </div>

                  {/* Service Category */}
                  <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200 hover:border-slate-300 transition-colors duration-200">
                    <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                      <Package className="h-4 w-4 text-slate-700" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                        Service Category
                      </p>
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {selectedRequest.service_category}
                      </p>
                    </div>
                  </div>

                  {/* Priority Level */}
                  <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200 hover:border-slate-300 transition-colors duration-200">
                    <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                      <AlertCircle className="h-4 w-4 text-slate-700" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                        Priority
                      </p>
                      <p className="text-sm font-medium text-slate-900 capitalize">
                        {selectedRequest.priority_level}
                      </p>
                    </div>
                  </div>

                  {/* Company */}
                  <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200 hover:border-slate-300 transition-colors duration-200">
                    <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                      <Building className="h-4 w-4 text-slate-700" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                        Company
                      </p>
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {selectedRequest.company}
                      </p>
                    </div>
                  </div>

                  {/* Department */}
                  <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200 hover:border-slate-300 transition-colors duration-200">
                    <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                      <Users className="h-4 w-4 text-slate-700" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                        Department
                      </p>
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {selectedRequest.department}
                      </p>
                    </div>
                  </div>

                  {/* Total Amount */}
                  <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200 hover:border-slate-300 transition-colors duration-200">
                    <div className="p-2 rounded-md bg-emerald-50 border border-emerald-200 shrink-0">
                      <DollarSign className="h-4 w-4 text-emerald-700" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                        Total Amount
                      </p>
                      <p className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
                        {formatCurrency(calculateTotal(selectedRequest.items))}
                      </p>
                    </div>
                  </div>

                  {/* Preferred Vendor */}
                  {selectedRequest.preferred_vendor && (
                    <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200 hover:border-slate-300 transition-colors duration-200">
                      <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                        <Building2 className="h-4 w-4 text-slate-700" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                          Preferred Vendor
                        </p>
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {selectedRequest.preferred_vendor}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Contact Person */}
                  {selectedRequest.contact_person && (
                    <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200 hover:border-slate-300 transition-colors duration-200">
                      <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                        <Contact className="h-4 w-4 text-slate-700" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                          Contact Person
                        </p>
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {selectedRequest.contact_person}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Requested By */}
                  <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200 hover:border-slate-300 transition-colors duration-200">
                    <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                      <User className="h-4 w-4 text-slate-700" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                        Requested By
                      </p>
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {selectedRequest.requested_by}
                      </p>
                    </div>
                  </div>

                  {/* Required By */}
                  {selectedRequest.required_by && (
                    <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200 hover:border-slate-300 transition-colors duration-200">
                      <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                        <Clock className="h-4 w-4 text-slate-700" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                          Required By
                        </p>
                        <p className="text-sm font-medium text-slate-900">
                          {formatDate(selectedRequest.required_by)}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Preferred Date */}
                  <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200 hover:border-slate-300 transition-colors duration-200">
                    <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                      <Calendar className="h-4 w-4 text-slate-700" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                        Preferred Date
                      </p>
                      <p className="text-sm font-medium text-slate-900">
                        {formatDate(selectedRequest.preferred_date)}
                      </p>
                    </div>
                  </div>

                  {/* Expected Completion */}
                  <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200 hover:border-slate-300 transition-colors duration-200">
                    <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                      <CheckCircle className="h-4 w-4 text-slate-700" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                        Expected Completion
                      </p>
                      <p className="text-sm font-medium text-slate-900">
                        {formatDate(selectedRequest.expected_completion)}
                      </p>
                    </div>
                  </div>

                  {/* Payment Method */}
                  {selectedRequest.payment_method && (
                    <div className="flex items-start gap-3 p-3 rounded-md bg-white border border-slate-200 hover:border-slate-300 transition-colors duration-200">
                      <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                        <CreditCard className="h-4 w-4 text-slate-700" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                          Payment Method
                        </p>
                        <p className="text-sm font-medium text-slate-900 capitalize">
                          {selectedRequest.payment_method}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Vehicle Section */}
                {selectedRequest.vehicle && (
                  <div className="border border-slate-200 rounded-md overflow-hidden bg-white">
                    <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center gap-2">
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
                          {selectedRequest.vehicle.plate_number}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                          Type
                        </p>
                        <p className="text-sm font-medium text-slate-900 capitalize">
                          {selectedRequest.vehicle.car_type}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-0.5">
                          Owner
                        </p>
                        <p className="text-sm font-medium text-slate-900">
                          {selectedRequest.vehicle.owners_first_name}{" "}
                          {selectedRequest.vehicle.owners_last_name}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Items Table */}
                {selectedRequest.items && selectedRequest.items.length > 0 && (
                  <div className="border border-slate-200 rounded-md overflow-hidden bg-white">
                    <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center gap-2">
                      <ShoppingCart className="h-4 w-4 text-slate-700" />
                      <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                        Request Items ({selectedRequest.items.length})
                      </h4>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                          <tr>
                            <th className="px-4 py-2.5 text-left font-medium">
                              Item
                            </th>
                            <th className="px-4 py-2.5 text-left font-medium">
                              Description
                            </th>
                            <th className="px-4 py-2.5 text-right font-medium">
                              Qty
                            </th>
                            <th className="px-4 py-2.5 text-right font-medium">
                              Unit Price
                            </th>
                            <th className="px-4 py-2.5 text-right font-medium">
                              Total
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {selectedRequest.items.map((item, idx) => (
                            <tr
                              key={idx}
                              className="bg-white hover:bg-slate-50/50 transition-colors duration-200"
                            >
                              <td className="px-4 py-3 font-medium text-slate-900">
                                {item.name}
                              </td>
                              <td className="px-4 py-3 text-slate-600">
                                {item.description}
                              </td>
                              <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-900">
                                {item.quantity}
                              </td>
                              <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-900">
                                {formatCurrency(Number(item.unitPrice))}
                              </td>
                              <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-slate-900">
                                {formatCurrency(
                                  Number(item.quantity) *
                                    Number(item.unitPrice),
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Supporting Documents */}
                {selectedRequest.supporting_documents &&
                  selectedRequest.supporting_documents.length > 0 && (
                    <div className="border border-slate-200 rounded-md overflow-hidden bg-white">
                      <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center gap-2">
                        <Paperclip className="h-4 w-4 text-slate-700" />
                        <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                          Supporting Documents
                        </h4>
                      </div>
                      <div className="p-4 flex flex-wrap gap-2">
                        {selectedRequest.supporting_documents.map(
                          (doc, idx) => (
                            <a
                              key={idx}
                              href={doc}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-slate-200 bg-white text-slate-700 text-sm hover:border-slate-300 hover:bg-slate-50 transition-all duration-200"
                            >
                              <FileText className="h-3.5 w-3.5 text-slate-500" />
                              <span className="truncate max-w-[200px]">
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

              <DialogFooter className="px-6 py-4 border-t border-slate-200 bg-white shrink-0">
                <Button
                  variant="outline"
                  onClick={() => setViewDialogOpen(false)}
                  className="border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300 transition-all duration-200 w-full sm:w-auto"
                >
                  Close
                </Button>
              </DialogFooter>
            </>
          ) : (
            <div className="p-6 flex-1 flex items-center justify-center bg-slate-50">
              <p className="text-sm text-slate-500">No request selected</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
