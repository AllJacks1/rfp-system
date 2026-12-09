import type ExcelJS from "exceljs";

export type ExcelCellValue = string | number | Date | null | undefined;

export interface ExcelColumn<T> {
  header: string;
  value: (row: T) => ExcelCellValue;
  width?: number;
  /** Excel number format, e.g. CURRENCY_FORMAT or DATE_FORMAT. */
  numFmt?: string;
}

export interface ExcelSheet<T> {
  sheetName: string;
  rows: T[];
  columns: ExcelColumn<T>[];
  /**
   * Attachment links of a record (images, PDFs...). Each link becomes a
   * clickable cell in its own "Attachment N" column after the other columns.
   */
  attachments?: (row: T) => (string | null | undefined)[] | null | undefined;
}

export interface ExcelExportOptions<T> {
  /** File name without extension; today's date is appended. */
  fileName: string;
  sheetName?: string;
  columns: ExcelColumn<T>[];
  attachments?: ExcelSheet<T>["attachments"];
}

export const CURRENCY_FORMAT = "#,##0.00;[Red]-#,##0.00";
export const DATE_FORMAT = "yyyy-mm-dd";
export const XLSX_MIME_TYPE =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** Parse numbers that may arrive as strings like "₱1,234.50". */
export function toNumber(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  const parsed = parseFloat(String(value ?? "").replace(/[^0-9.-]+/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

/** Turn a date string into a Date, or null when missing/invalid. */
export function toDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Excel sheet names: max 31 chars, no []:*?/\ characters. */
function safeSheetName(name: string): string {
  return name.replace(/[[\]:*?/\\]/g, " ").slice(0, 31) || "Sheet1";
}

export function localDateStamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const cleanLinks = (links: (string | null | undefined)[] | null | undefined) =>
  (links ?? []).filter(
    (link): link is string => typeof link === "string" && link.trim() !== "",
  );

function addSheet<T>(
  workbook: ExcelJS.Workbook,
  { sheetName, rows, columns, attachments }: ExcelSheet<T>,
): void {
  const worksheet = workbook.addWorksheet(safeSheetName(sheetName), {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  const linksPerRow = attachments
    ? rows.map((row) => cleanLinks(attachments(row)))
    : [];
  // Always show at least one attachment column so "no attachments" is visible.
  const attachmentCount = attachments
    ? linksPerRow.reduce((max, links) => Math.max(max, links.length), 1)
    : 0;

  worksheet.columns = [
    ...columns.map((col, i) => ({
      header: col.header,
      key: `c${i}`,
      width: col.width ?? Math.max(12, col.header.length + 4),
      style: col.numFmt ? { numFmt: col.numFmt } : undefined,
    })),
    ...Array.from({ length: attachmentCount }, (_, i) => ({
      header: `Attachment ${i + 1}`,
      key: `a${i}`,
      width: 45,
    })),
  ];

  rows.forEach((row, rowIndex) => {
    const record: Record<string, ExcelCellValue | ExcelJS.CellHyperlinkValue> =
      {};
    columns.forEach((col, i) => {
      record[`c${i}`] = col.value(row) ?? null;
    });
    (linksPerRow[rowIndex] ?? []).forEach((link, i) => {
      record[`a${i}`] = { text: link, hyperlink: link };
    });
    worksheet.addRow(record);
  });

  worksheet.eachRow((row, rowNumber) => {
    row.eachCell((cell, colNumber) => {
      const isLink = colNumber > columns.length;
      // Links are long; keep them on one line instead of wrapping.
      cell.alignment = { wrapText: !isLink, vertical: "top" };
      if (isLink && rowNumber > 1) {
        cell.font = { color: { argb: "FF0563C1" }, underline: true };
      }
    });
    if (rowNumber === 1) {
      row.font = { bold: true };
      row.alignment = { vertical: "middle", horizontal: "center" };
    }
  });

  const totalColumns = columns.length + attachmentCount;
  if (totalColumns > 0) {
    worksheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1, column: totalColumns },
    };
  }
}

/** Build an .xlsx file with one worksheet per sheet. Works in browser and Node. */
export async function buildWorkbook(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sheets: ExcelSheet<any>[],
): Promise<ArrayBuffer> {
  // Load exceljs only when the user exports, to keep it out of page bundles.
  const { default: Excel } = await import("exceljs");
  const workbook: ExcelJS.Workbook = new Excel.Workbook();
  workbook.created = new Date();

  for (const sheet of sheets) addSheet(workbook, sheet);

  return (await workbook.xlsx.writeBuffer()) as ArrayBuffer;
}

/** Save a file in the browser. */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Revoke after the click has been handled so the download is not cut off.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export async function exportToExcel<T>(
  rows: T[],
  { fileName, sheetName, columns, attachments }: ExcelExportOptions<T>,
): Promise<void> {
  const buffer = await buildWorkbook([
    { sheetName: sheetName ?? fileName, rows, columns, attachments },
  ]);
  downloadBlob(
    new Blob([buffer], { type: XLSX_MIME_TYPE }),
    `${fileName}_${localDateStamp()}.xlsx`,
  );
}
