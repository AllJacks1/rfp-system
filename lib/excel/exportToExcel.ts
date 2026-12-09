import type ExcelJS from "exceljs";

export type ExcelCellValue = string | number | Date | null | undefined;

export interface ExcelColumn<T> {
  header: string;
  value: (row: T) => ExcelCellValue;
  width?: number;
  /** Excel number format, e.g. CURRENCY_FORMAT or DATE_FORMAT. */
  numFmt?: string;
}

export interface ExcelExportOptions<T> {
  /** File name without extension; today's date is appended. */
  fileName: string;
  sheetName?: string;
  columns: ExcelColumn<T>[];
}

export const CURRENCY_FORMAT = "#,##0.00;[Red]-#,##0.00";
export const DATE_FORMAT = "yyyy-mm-dd";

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

function localDateStamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export async function exportToExcel<T>(
  rows: T[],
  { fileName, sheetName, columns }: ExcelExportOptions<T>,
): Promise<void> {
  // Load exceljs only when the user exports, to keep it out of page bundles.
  const { default: Excel } = await import("exceljs");
  const workbook: ExcelJS.Workbook = new Excel.Workbook();
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet(safeSheetName(sheetName ?? fileName), {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  worksheet.columns = columns.map((col, i) => ({
    header: col.header,
    key: `c${i}`,
    width: col.width ?? Math.max(12, col.header.length + 4),
    style: col.numFmt ? { numFmt: col.numFmt } : undefined,
  }));

  for (const row of rows) {
    const record: Record<string, ExcelCellValue> = {};
    columns.forEach((col, i) => {
      record[`c${i}`] = col.value(row) ?? null;
    });
    worksheet.addRow(record);
  }

  worksheet.eachRow((row, rowNumber) => {
    row.eachCell((cell) => {
      cell.alignment = { wrapText: true, vertical: "top" };
    });
    if (rowNumber === 1) {
      row.font = { bold: true };
      row.alignment = { vertical: "middle", horizontal: "center" };
    }
  });

  if (columns.length > 0) {
    worksheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1, column: columns.length },
    };
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${fileName}_${localDateStamp()}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Revoke after the click has been handled so the download is not cut off.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
