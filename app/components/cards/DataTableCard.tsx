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
import {
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  FileText,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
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
  pageSizeOptions = [5, 10, 20, 50],
  defaultPageSize = 10,
  actions,
  emptyState,
  headerActions,
  className = "",
  tableClassName = "",
  headerClassName = "",
  rowClassName,
}: DataTableCardProps<T>) {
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
      <CardHeader className="border-b border-slate-200 px-5 py-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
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

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            {searchable && (
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder={searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-9 border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800"
                />
              </div>
            )}

            {filterable && filterOptions.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300"
                  >
                    <Filter className="mr-2 h-3.5 w-3.5" />
                    <span className="text-xs font-medium uppercase tracking-wider">
                      {filterValue === "all"
                        ? "Filter"
                        : filterOptions.find((o) => o.value === filterValue)
                            ?.label || "Filter"}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-40 border-slate-200 shadow-sm"
                >
                  <DropdownMenuItem
                    className="cursor-pointer text-sm text-slate-700 focus:bg-slate-50 focus:text-slate-900"
                    onClick={() => setFilterValue("all")}
                  >
                    All
                  </DropdownMenuItem>
                  {filterOptions.map((option) => (
                    <DropdownMenuItem
                      key={option.value}
                      className="cursor-pointer text-sm text-slate-700 focus:bg-slate-50 focus:text-slate-900"
                      onClick={() => setFilterValue(option.value)}
                    >
                      {option.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {headerActions}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table className={tableClassName}>
            <TableHeader>
              <TableRow
                className={`border-b border-slate-200 hover:bg-transparent bg-slate-50/80 ${headerClassName}`}
              >
                {columns.map((column) => (
                  <TableHead
                    key={String(column.key)}
                    className={`h-10 px-5 text-xs font-medium text-slate-500 uppercase tracking-wider ${
                      column.width || ""
                    } ${column.align === "center" ? "text-center" : ""} ${
                      column.align === "right" ? "text-right" : ""
                    }`}
                  >
                    <div
                      className={`flex items-center gap-1.5 ${
                        column.align === "center" ? "justify-center" : ""
                      } ${column.align === "right" ? "justify-end" : ""}`}
                    >
                      <span>{column.header}</span>

                      {column.sortable && (
                        <button
                          type="button"
                          className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                          onClick={() => handleSort(column.key)}
                          aria-label={`Sort by ${column.header}`}
                        >
                          {sortConfig?.key === column.key ? (
                            sortConfig.direction === "asc" ? (
                              <ArrowUp className="h-3.5 w-3.5" />
                            ) : (
                              <ArrowDown className="h-3.5 w-3.5" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </TableHead>
                ))}
                {actions && (
                  <TableHead className="h-10 px-5 text-xs font-medium text-slate-500 uppercase tracking-wider text-center w-48">
                    Actions
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.length > 0 ? (
                paginatedData.map((row) => (
                  <TableRow
                    key={keyExtractor(row)}
                    className={`border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors ${
                      rowClassName?.(row) || ""
                    }`}
                  >
                    {columns.map((column) => (
                      <TableCell
                        key={`${keyExtractor(row)}-${String(column.key)}`}
                        className={`px-5 py-3 align-middle text-sm font-medium text-slate-900 ${
                          column.align === "center" ? "text-center" : ""
                        } ${column.align === "right" ? "text-right" : ""}`}
                      >
                        {column.render
                          ? column.render(row)
                          : String(row[column.key as keyof T] ?? "—")}
                      </TableCell>
                    ))}
                    {actions && (
                      <TableCell className="px-5 py-3 text-right align-middle">
                        <div className="flex items-center justify-end gap-2">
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
                    className="h-56 text-center"
                  >
                    {emptyState || (
                      <div className="flex flex-col items-center justify-center py-8 text-slate-400">
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-md border border-slate-200 bg-slate-50">
                          <FileText className="h-5 w-5 text-slate-400" />
                        </div>
                        <p className="text-sm font-medium text-slate-600">
                          No data found
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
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
          <div className="border-t border-slate-200 px-5 py-3.5">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-medium tabular-nums text-slate-900">
                  {startIndex + 1}
                </span>{" "}
                to{" "}
                <span className="font-medium tabular-nums text-slate-900">
                  {Math.min(endIndex, sortedData.length)}
                </span>{" "}
                of{" "}
                <span className="font-medium tabular-nums text-slate-900">
                  {sortedData.length}
                </span>{" "}
                results
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="h-8 w-8 p-0 border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                <div className="flex items-center gap-1">
                  {getPageNumbers().map((page, idx) =>
                    page === "..." ? (
                      <span key={idx} className="px-1.5 text-xs text-slate-400">
                        …
                      </span>
                    ) : (
                      <Button
                        key={idx}
                        variant={currentPage === page ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(page as number)}
                        className={`h-8 w-8 p-0 text-xs font-medium tabular-nums ${
                          currentPage === page
                            ? "bg-slate-800 text-white border-slate-800 hover:bg-slate-700"
                            : "border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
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
                  className="h-8 w-8 p-0 border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Rows per page</span>
                <Select
                  value={pageSize.toString()}
                  onValueChange={(value) => {
                    setPageSize(Number(value));
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="h-8 w-[70px] border-slate-200 text-xs text-slate-700 focus:ring-1 focus:ring-slate-800">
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
