import type {
  Item,
  LiquidationInterface,
  Order,
  Request,
  RequestForPaymentInterface,
} from "@/lib/interfaces";
import {
  CURRENCY_FORMAT,
  DATE_FORMAT,
  ExcelColumn,
  toDate,
  toNumber,
} from "./exportToExcel";

const itemsTotal = (items: Item[] | null | undefined): number =>
  (items ?? []).reduce(
    (sum, item) => sum + toNumber(item.quantity) * toNumber(item.unitPrice),
    0,
  );

const itemsSummary = (items: Item[] | null | undefined): string =>
  (items ?? [])
    .map((item) => `${item.quantity} ${item.unit ?? ""} ${item.name}`.trim())
    .join("\n");

const vehicleLabel = (
  vehicle:
    | { car_type?: string; plate_number?: string }
    | null
    | undefined,
): string =>
  vehicle
    ? [vehicle.car_type, vehicle.plate_number].filter(Boolean).join(" · ")
    : "";

const vehicleOwner = (
  vehicle:
    | { owners_first_name?: string; owners_last_name?: string }
    | null
    | undefined,
): string =>
  vehicle
    ? [vehicle.owners_first_name, vehicle.owners_last_name]
        .filter(Boolean)
        .join(" ")
    : "";

/** Columns shared by service/purchase requests and orders. */
function sharedColumns<T extends Request | Order>(): ExcelColumn<T>[] {
  return [
    { header: "Title", value: (r) => r.title, width: 30 },
    { header: "Category", value: (r) => r.service_category, width: 18 },
    { header: "Description", value: (r) => r.description, width: 50 },
    { header: "Company", value: (r) => r.company, width: 24 },
    { header: "Department", value: (r) => r.department, width: 22 },
    { header: "Requested By", value: (r) => r.requested_by, width: 22 },
    { header: "Priority", value: (r) => r.priority_level, width: 12 },
    { header: "Status", value: (r) => r.status, width: 14 },
    {
      header: "Rejection Reason",
      value: (r) => r.rejection_reason ?? "",
      width: 30,
    },
    {
      header: "Preferred Date",
      value: (r) => toDate(r.preferred_date),
      numFmt: DATE_FORMAT,
      width: 14,
    },
    {
      header: "Expected Completion",
      value: (r) => toDate(r.expected_completion),
      numFmt: DATE_FORMAT,
      width: 14,
    },
    { header: "Required By", value: (r) => r.required_by, width: 18 },
    { header: "Preferred Vendor", value: (r) => r.preferred_vendor, width: 24 },
    { header: "Contact Person", value: (r) => r.contact_person, width: 22 },
    { header: "Payment Method", value: (r) => r.payment_method, width: 18 },
    { header: "Vehicle", value: (r) => vehicleLabel(r.vehicle), width: 24 },
    {
      header: "Vehicle Owner",
      value: (r) => vehicleOwner(r.vehicle),
      width: 24,
    },
    { header: "Items", value: (r) => itemsSummary(r.items), width: 40 },
    {
      header: "Total Amount",
      value: (r) => itemsTotal(r.items),
      numFmt: CURRENCY_FORMAT,
      width: 16,
    },
  ];
}

export const requestExportColumns: ExcelColumn<Request>[] = [
  { header: "Request #", value: (r) => r.request_number, width: 20 },
  ...sharedColumns<Request>(),
  {
    header: "Date Created",
    value: (r) => toDate(r.created_at),
    numFmt: DATE_FORMAT,
    width: 14,
  },
];

export const orderExportColumns: ExcelColumn<Order>[] = [
  { header: "Order #", value: (r) => r.order_number, width: 20 },
  ...sharedColumns<Order>(),
  { header: "Prepared By", value: (r) => r.order_prepared_by, width: 22 },
  { header: "Approved By", value: (r) => r.approved_by ?? "", width: 22 },
  {
    header: "Approved On",
    value: (r) => toDate(r.approved_on),
    numFmt: DATE_FORMAT,
    width: 14,
  },
];

export const liquidationExportColumns: ExcelColumn<LiquidationInterface>[] = [
  { header: "Liquidation #", value: (r) => r.liquidation_number, width: 20 },
  { header: "RFP #", value: (r) => r.rfp_number, width: 20 },
  {
    header: "Date Created",
    value: (r) => toDate(r.created_at),
    numFmt: DATE_FORMAT,
    width: 14,
  },
  { header: "Requested By", value: (r) => r.requested_by, width: 22 },
  { header: "Department", value: (r) => r.department, width: 22 },
  { header: "Payable To", value: (r) => r.payable_to, width: 24 },
  { header: "Payment Method", value: (r) => r.payment_method, width: 18 },
  { header: "Vehicle", value: (r) => vehicleLabel(r.vehicle), width: 24 },
  { header: "Vehicle Owner", value: (r) => vehicleOwner(r.vehicle), width: 24 },
  {
    header: "Original Amount",
    value: (r) => toNumber(r.original_amount),
    numFmt: CURRENCY_FORMAT,
    width: 16,
  },
  {
    header: "Total Liquidated",
    value: (r) => toNumber(r.total_liquidated),
    numFmt: CURRENCY_FORMAT,
    width: 16,
  },
  {
    header: "Remaining Balance",
    value: (r) => toNumber(r.remaining_balance),
    numFmt: CURRENCY_FORMAT,
    width: 16,
  },
  { header: "Status", value: (r) => r.status, width: 14 },
  { header: "Approved By", value: (r) => r.approved_by ?? "", width: 22 },
  {
    header: "Approved Date",
    value: (r) => toDate(r.approved_date),
    numFmt: DATE_FORMAT,
    width: 14,
  },
];

export const rfpExportColumns: ExcelColumn<RequestForPaymentInterface>[] = [
  { header: "RFP #", value: (r) => r.rfp_number, width: 20 },
  { header: "Order #", value: (r) => r.order_number, width: 20 },
  {
    header: "Date Created",
    value: (r) => toDate(r.created_at),
    numFmt: DATE_FORMAT,
    width: 14,
  },
  {
    header: "Request Date",
    value: (r) => toDate(r.request_date),
    numFmt: DATE_FORMAT,
    width: 14,
  },
  {
    header: "Due Date",
    value: (r) => toDate(r.due_date),
    numFmt: DATE_FORMAT,
    width: 14,
  },
  { header: "Description", value: (r) => r.description, width: 50 },
  { header: "Requested By", value: (r) => r.requested_by, width: 22 },
  { header: "Department", value: (r) => r.department, width: 22 },
  { header: "Payable To", value: (r) => r.payable_to, width: 24 },
  { header: "Contact Number", value: (r) => r.contact_number, width: 18 },
  { header: "Payment Method", value: (r) => r.payment_method, width: 18 },
  { header: "Vehicle", value: (r) => vehicleLabel(r.vehicle), width: 24 },
  { header: "Vehicle Owner", value: (r) => vehicleOwner(r.vehicle), width: 24 },
  {
    header: "Line Items",
    value: (r) =>
      (r.line_items ?? [])
        .map((li) =>
          [li.invoice_number, li.particulars, `${li.qty} x ${li.price}`]
            .filter(Boolean)
            .join(" · "),
        )
        .join("\n"),
    width: 50,
  },
  {
    header: "Total Payable",
    value: (r) => toNumber(r.total_payable),
    numFmt: CURRENCY_FORMAT,
    width: 16,
  },
  { header: "Status", value: (r) => r.status, width: 14 },
  { header: "Approved By", value: (r) => r.approved_by ?? "", width: 22 },
  {
    header: "Approved Date",
    value: (r) => toDate(r.approved_date),
    numFmt: DATE_FORMAT,
    width: 14,
  },
];

/** Attachment links stored on any record type. */
export const recordAttachments = (r: {
  supporting_documents?: string[] | null;
}): string[] => r.supporting_documents ?? [];
