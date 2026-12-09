"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import {
  FileIcon,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type FileGalleryProps = {
  documents: string[];
  orderNumber?: string;
};

export default function FileGallery({
  documents,
  orderNumber,
}: FileGalleryProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isImage, setIsImage] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const imageRef = useRef<HTMLDivElement>(null);

  const isImageFile = (url: string): boolean => {
    return /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(url.split("?")[0]);
  };

  const resetZoom = () => setZoomLevel(1);
  const zoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.25, 5));
  const zoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.25, 0.5));

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (e.deltaY < 0) zoomIn();
    else zoomOut();
  };

  if (!documents?.length) {
    return (
      <p className="text-sm text-slate-500 py-4 text-center">
        No documents attached
      </p>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {documents.map((url, index) => {
          const isImg = isImageFile(url);
          const fileName =
            url.split("/").pop()?.split("?")[0] || `File ${index + 1}`;

          return (
            <button
              key={index}
              type="button"
              onClick={() => {
                setPreviewUrl(url);
                setIsImage(isImg);
                setZoomLevel(1);
              }}
              className="group relative aspect-[4/3] border border-slate-200 rounded-md overflow-hidden cursor-pointer bg-white text-left hover:border-slate-300 hover:shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-1"
            >
              {isImg ? (
                <Image
                  src={url}
                  alt={fileName}
                  fill
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 gap-2 p-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-white">
                    <FileIcon className="h-5 w-5 text-slate-500" />
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono text-center truncate w-full">
                    {fileName}
                  </span>
                </div>
              )}

              <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/40 transition-colors flex items-center justify-center">
                <ExternalLink className="h-5 w-5 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Preview Dialog */}
      <Dialog
        open={!!previewUrl}
        onOpenChange={(open) => {
          if (!open) {
            setPreviewUrl(null);
            setZoomLevel(1);
          }
        }}
      >
        <DialogContent className="sm:max-w-[92vw] lg:max-w-[1100px] w-full max-h-[92vh] p-0 gap-0 flex flex-col overflow-hidden border border-slate-200 rounded-md shadow-sm">
          <DialogTitle className="sr-only">Document Preview</DialogTitle>

          {previewUrl && (
            <>
              {/* Toolbar */}
              <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 bg-white shrink-0">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {orderNumber
                      ? `Documents · ${orderNumber}`
                      : "Document Preview"}
                  </p>
                  <p className="text-[11px] text-slate-500 font-mono truncate mt-0.5">
                    {previewUrl.split("/").pop()?.split("?")[0]}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {isImage && (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={zoomOut}
                        className="h-8 w-8 p-0 border-slate-200 text-slate-700 hover:bg-slate-50"
                      >
                        <ZoomOut className="h-3.5 w-3.5" />
                      </Button>
                      <span className="px-2.5 h-8 inline-flex items-center justify-center border border-slate-200 rounded-md bg-slate-50 text-xs font-mono tabular-nums text-slate-700 min-w-[64px]">
                        {Math.round(zoomLevel * 100)}%
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={zoomIn}
                        className="h-8 w-8 p-0 border-slate-200 text-slate-700 hover:bg-slate-50"
                      >
                        <ZoomIn className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={resetZoom}
                        className="h-8 w-8 p-0 border-slate-200 text-slate-700 hover:bg-slate-50"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </Button>
                      <div className="w-px h-5 bg-slate-200 mx-1" />
                    </>
                  )}
                  <a
                    href={previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1.5 px-3 text-xs font-medium border border-slate-200 rounded-md text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors"
                  >
                    Open
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 min-h-0 overflow-hidden bg-slate-100">
                {isImage ? (
                  <div
                    ref={imageRef}
                    className="h-full w-full overflow-auto"
                    onWheel={handleWheel}
                    style={{ cursor: zoomLevel > 1 ? "grab" : "default" }}
                  >
                    <div
                      className="min-h-full min-w-full flex items-center justify-center p-6 transition-transform duration-150 origin-center"
                      style={{ transform: `scale(${zoomLevel})` }}
                    >
                      <Image
                        src={previewUrl}
                        alt="Preview"
                        width={1800}
                        height={1400}
                        className="max-h-[78vh] w-auto max-w-[90vw] rounded-md shadow-sm border border-slate-200 bg-white"
                        style={{ objectFit: "contain" }}
                        unoptimized
                        priority
                      />
                    </div>
                  </div>
                ) : (
                  <div className="h-full min-h-[50vh] flex flex-col items-center justify-center gap-4 p-8">
                    <div className="flex h-14 w-14 items-center justify-center rounded-md border border-slate-200 bg-white shadow-sm">
                      <FileIcon className="h-7 w-7 text-slate-500" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold text-slate-900">
                        Preview not available
                      </p>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm">
                        This file type can&apos;t be previewed in the browser.
                        Open it in a new tab instead.
                      </p>
                    </div>
                    <a
                      href={previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-2 px-4 text-sm font-medium bg-slate-900 hover:bg-slate-800 text-white rounded-md transition-colors"
                    >
                      Open document
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
