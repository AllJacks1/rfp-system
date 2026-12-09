"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadBlob, localDateStamp } from "@/lib/excel/exportToExcel";

/**
 * Downloads one .xlsx with every request, order, request for payment and
 * liquidation (one sheet each), including links to each record's attachments.
 */
export default function ExportAllRecordsButton() {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    const toastId = toast.loading("Preparing export of all records...");
    try {
      const response = await fetch("/api/export/all-records", {
        cache: "no-store",
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const blob = await response.blob();
      downloadBlob(blob, `All_Records_${localDateStamp()}.xlsx`);
      toast.success("All records exported", { id: toastId });
    } catch (error) {
      console.error("Export all records failed:", error);
      toast.error("Failed to export records", { id: toastId });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button
      variant="outline"
      onClick={handleExport}
      disabled={isExporting}
      title="Export every record, with attachment links, to one Excel file"
      className="border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300"
    >
      {isExporting ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Download className="mr-2 h-4 w-4" />
      )}
      Export All Records
    </Button>
  );
}
