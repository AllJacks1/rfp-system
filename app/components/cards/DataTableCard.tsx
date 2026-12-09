"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";
import { ExcelExportOptions, exportToExcel } from "@/lib/excel/exportToExcel";
import {
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  FileText,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  Loader2,
} from "lucide-react";

// Types (unchanged)
export interface Column<T> {
  key: keyof T | string;
  header: string;
  width?: string;
  align?: "left" | "center" | "right";
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
}

export interface FilterOption {
  value: string;
  label: string;
}

export interface DataTableCardProps<T> {
  data: T[];
  columns: Column<T>[];
  keyExtractor: (row: T) => string;
  title?: string;
  subtitle?: string;
  searchPlaceholder?: string;
  searchable?: boolean;
  searchKeys?: (keyof T)[];
  filterable?: boolean;
  filterKey?: keyof T;
  filterOptions?: FilterOption[];
  pagination?: boolean;
  pageSizeOptions?: number[];
  defaultPageSize?: number;
  actions?: (row: T) => React.ReactNode;
  emptyState?: React.ReactNode;
  headerActions?: React.ReactNode;
  className?: string;
  tableClassName?: string;
  headerClassName?: string;
  rowClassName?: (row: T) => string;
  /** When set, shows an Export button that saves every record in `data` to .xlsx. */
  exportOptions?: ExcelExportOptions<T>;
}

export function DataTableCard<T>({
  data,
  columns,
  keyExtractor,
  title = "Data Table",
  subtitle,
  searchPlaceholder = "Search...",
  searchable = true,
  searchKeys = [],
  filterable = false,
  filterKey,
  filterOptions = [],
  pagination = true,
  pageSizeOptions = [10, 20, 50, 100],
  defaultPageSize = 10,
  actions,
  emptyState,
  headerActions,
  className = "",
  tableClassName = "",
  headerClassName = "",
  rowClassName,
  exportOptions,
}: DataTableCardProps<T>) {
  const [isExporting, setIsExporting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterValue, setFilterValue] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [sortConfig, setSortConfig] = useState<{
    key: keyof T | string;
    direction: "asc" | "desc";
  } | null>(null);

  // Filter and search data
  const filteredData = data.filter((row) => {
    const matchesSearch =
      !searchable ||
      !searchQuery ||
      searchKeys.some((key) => {
        const value = row[key];
        return String(value).toLowerCase().includes(searchQuery.toLowerCase());
      });

    const matchesFilter =
      !filterable ||
      filterValue === "all" ||
      (filterKey &&
        String(row[filterKey]).toLowerCase() === filterValue.toLowerCase());

    return matchesSearch && matchesFilter;
  });

  // Sort data
  const sortedData = sortConfig
    ? [...filteredData].sort((a, b) => {
        const aValue = a[sortConfig.key as keyof T];
        const bValue = b[sortConfig.key as keyof T];

        if (aValue == null) return 1;
        if (bValue == null) return -1;

        if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      })
    : filteredData;

  // Pagination
  const totalPages = Math.ceil(sortedData.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedData = pagination
    ? sortedData.slice(startIndex, endIndex)
    : sortedData;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterValue, pageSize, sortConfig]);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else if (currentPage <= 3) {
      for (let i = 1; i <= 4; i++) pages.push(i);
      pages.push("...");
      pages.push(totalPages);
    } else if (currentPage >= totalPages - 2) {
      pages.push(1);
      pages.push("...");
      for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      pages.push("...");
      for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
      pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  const handleExport = async () => {
    if (!exportOptions) return;
    if (data.length === 0) {
      toast.error("No records to export");
      return;
    }
    setIsExporting(true);
    try {
      await exportToExcel(data, exportOptions);
      toast.success(`Exported ${data.length} records`);
    } catch (error) {
      console.error("Excel export failed:", error);
      toast.error("Failed to export records");
    } finally {
      setIsExporting(false);
    }
  };

  const handleSort = (key: keyof T | string) => {
    if (!columns.find((c) => c.key === key)?.sortable) return;

    setSortConfig((current) => ({
      key,
      direction:
        current?.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
  };

  return (
    <Card
      className={`border border-slate-200 shadow-sm bg-white rounded-md transition-all duration-200 hover:shadow-md hover:border-slate-300 ${className}`}
    >
      <CardHeader className="border-b border-slate-200 px-4 py-3">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-slate-400 mt-0.5 font-normal">
                {subtitle}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            {searchable && (
              <div className="relative w-full md:w-80 lg:w-96">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <Input
                  placeholder={searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 h-8 border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800 rounded-md"
                />
              </div>
            )}

            {filterable && filterOptions.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300 px-2.5"
                  >
                    <Filter className="mr-1.5 h-3.5 w-3.5" />
                    <span className="text-[10px] font-medium uppercase tracking-wider">
                      {filterValue === "all"
                        ? "Filter"
                        : filterOptions.find((o) => o.value === filterValue)
                            ?.label || "Filter"}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-36 border-slate-200 shadow-sm"
                >
                  <DropdownMenuItem
                    className="cursor-pointer text-xs text-slate-700 focus:bg-slate-50 focus:text-slate-900"
                    onClick={() => setFilterValue("all")}
                  >
                    All
                  </DropdownMenuItem>
                  {filterOptions.map((option) => (
                    <DropdownMenuItem
                      key={option.value}
                      className="cursor-pointer text-xs text-slate-700 focus:bg-slate-50 focus:text-slate-900"
                      onClick={() => setFilterValue(option.value)}
                    >
                      {option.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {exportOptions && (
              <Button
                variant="outline"
                onClick={handleExport}
                disabled={isExporting}
                title={`Export all ${data.length} records to Excel`}
                className="border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300"
              >
                {isExporting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Download className="mr-2 h-4 w-4" />
                )}
                Export All
              </Button>
            )}

            {headerActions}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto -mt-4.5">
          <Table className={`border-collapse ${tableClassName}`}>
            <TableHeader>
              <TableRow
                className={`border-b border-t border-slate-300 hover:bg-transparent bg-slate-100 ${headerClassName}`}
              >
                {columns.map((column, colIdx) => (
                  <TableHead
                    key={String(column.key)}
                    className={`h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 last:border-r-0 select-none ${
                      column.width || ""
                    } ${column.align === "center" ? "text-center" : ""} ${
                      column.align === "right" ? "text-right" : ""
                    }`}
                  >
                    <div
                      className={`flex items-center gap-1 ${
                        column.align === "center" ? "justify-center" : ""
                      } ${column.align === "right" ? "justify-end" : ""}`}
                    >
                      <span>{column.header}</span>

                      {column.sortable && (
                        <button
                          type="button"
                          className="inline-flex h-5 w-5 items-center justify-center rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
                          onClick={() => handleSort(column.key)}
                          aria-label={`Sort by ${column.header}`}
                        >
                          {sortConfig?.key === column.key ? (
                            sortConfig.direction === "asc" ? (
                              <ArrowUp className="h-3 w-3" />
                            ) : (
                              <ArrowDown className="h-3 w-3" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3 w-3" />
                          )}
                        </button>
                      )}
                    </div>
                  </TableHead>
                ))}
                {actions && (
                  <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider text-center w-36 border-l border-slate-200">
                    Actions
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.length > 0 ? (
                paginatedData.map((row, rowIdx) => (
                  <TableRow
                    key={keyExtractor(row)}
                    className={`border-b border-slate-200 last:border-b-0 transition-colors ${
                      rowIdx % 2 === 0 ? "bg-white" : "bg-slate-50/70"
                    } hover:bg-slate-100/80 ${rowClassName?.(row) || ""}`}
                  >
                    {columns.map((column) => (
                      <TableCell
                        key={`${keyExtractor(row)}-${String(column.key)}`}
                        className={`px-3 py-1.5 align-middle text-xs text-slate-800 border-r border-slate-100 last:border-r-0 ${
                          column.align === "center" ? "text-center" : ""
                        } ${column.align === "right" ? "text-right" : ""}`}
                      >
                        {column.render
                          ? column.render(row)
                          : String(row[column.key as keyof T] ?? "—")}
                      </TableCell>
                    ))}
                    {actions && (
                      <TableCell className="px-3 py-1.5 text-right align-middle border-l border-slate-100">
                        <div className="flex items-center justify-end gap-1.5">
                          {actions(row)}
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : (
                <TableRow className="hover:bg-transparent">
                  <TableCell
                    colSpan={columns.length + (actions ? 1 : 0)}
                    className="h-48 text-center"
                  >
                    {emptyState || (
                      <div className="flex flex-col items-center justify-center py-6 text-slate-400">
                        <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-slate-50">
                          <FileText className="h-4 w-4 text-slate-400" />
                        </div>
                        <p className="text-sm font-medium text-slate-600">
                          No data found
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          Try adjusting your search or filter criteria
                        </p>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {pagination && sortedData.length > 0 && (
          <div className="border-t border-slate-200 px-4 py-2.5 bg-slate-50/50">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-[11px] text-slate-500">
                Showing{" "}
                <span className="font-medium tabular-nums text-slate-800">
                  {startIndex + 1}
                </span>
                –
                <span className="font-medium tabular-nums text-slate-800">
                  {Math.min(endIndex, sortedData.length)}
                </span>{" "}
                of{" "}
                <span className="font-medium tabular-nums text-slate-800">
                  {sortedData.length}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="h-7 w-7 p-0 border-slate-200 text-slate-600 hover:bg-white hover:border-slate-300 disabled:opacity-40 rounded-md"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </Button>

                <div className="flex items-center gap-0.5">
                  {getPageNumbers().map((page, idx) =>
                    page === "..." ? (
                      <span
                        key={idx}
                        className="px-1 text-[11px] text-slate-400"
                      >
                        …
                      </span>
                    ) : (
                      <Button
                        key={idx}
                        variant={currentPage === page ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(page as number)}
                        className={`h-7 w-7 p-0 text-[11px] font-medium tabular-nums rounded-md ${
                          currentPage === page
                            ? "bg-slate-800 text-white border-slate-800 hover:bg-slate-700"
                            : "border-slate-200 text-slate-600 hover:bg-white hover:border-slate-300"
                        }`}
                      >
                        {page}
                      </Button>
                    ),
                  )}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="h-7 w-7 p-0 border-slate-200 text-slate-600 hover:bg-white hover:border-slate-300 disabled:opacity-40 rounded-md"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-500">Rows</span>
                <Select
                  value={pageSize.toString()}
                  onValueChange={(value) => {
                    setPageSize(Number(value));
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="h-7 w-[64px] border-slate-200 text-[11px] text-slate-700 focus:ring-1 focus:ring-slate-800 rounded-md">
                    <SelectValue placeholder={pageSize} />
                  </SelectTrigger>
                  <SelectContent side="top" className="border-slate-200">
                    {pageSizeOptions.map((size) => (
                      <SelectItem
                        key={size}
                        value={`${size}`}
                        className="text-xs tabular-nums"
                      >
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
