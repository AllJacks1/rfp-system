import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  getAllOrders,
  getAllRequests,
  getLiquidatedRFPs,
  getRFPsWithOrderDetails,
} from "@/lib/data/records";
import {
  buildWorkbook,
  localDateStamp,
  XLSX_MIME_TYPE,
} from "@/lib/excel/exportToExcel";
import {
  liquidationExportColumns,
  orderExportColumns,
  recordAttachments,
  requestExportColumns,
  rfpExportColumns,
} from "@/lib/excel/recordColumns";

export const dynamic = "force-dynamic";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

/** Links that expire within this window are re-signed for the export. */
const REFRESH_WINDOW_SECONDS = 60 * 60 * 24 * 30; // 30 days
/** Lifetime of a re-signed link in the exported file. */
const REFRESHED_LINK_SECONDS = 60 * 60 * 24 * 365; // 1 year

const SIGNED_URL_PATTERN = /\/storage\/v1\/object\/sign\/([^/]+)\/([^?]+)\?token=([^&]+)/;

/** Seconds since epoch at which a Supabase signed URL token expires, if known. */
function tokenExpiry(token: string): number | null {
  try {
    const payload = JSON.parse(
      Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8"),
    );
    return typeof payload.exp === "number" ? payload.exp : null;
  } catch {
    return null;
  }
}

/**
 * Some attachments are stored as short-lived signed URLs (e.g. 7 days for
 * liquidation uploads). Re-sign the ones that are expired or about to expire
 * so the links in the spreadsheet open. Links that cannot be re-signed are
 * kept as they are.
 */
async function refreshSignedLinks(
  supabase: SupabaseServerClient,
  links: string[],
): Promise<Map<string, string>> {
  const now = Math.floor(Date.now() / 1000);
  const toRefresh = new Map<string, { bucket: string; path: string }>();

  for (const link of new Set(links)) {
    const match = link.match(SIGNED_URL_PATTERN);
    if (!match) continue;
    const exp = tokenExpiry(decodeURIComponent(match[3]));
    if (exp !== null && exp > now + REFRESH_WINDOW_SECONDS) continue;
    toRefresh.set(link, {
      bucket: decodeURIComponent(match[1]),
      path: decodeURIComponent(match[2]),
    });
  }

  const byBucket = new Map<string, string[]>();
  for (const { bucket, path } of toRefresh.values()) {
    byBucket.set(bucket, [...(byBucket.get(bucket) ?? []), path]);
  }

  const fresh = new Map<string, string>(); // "bucket/path" -> new URL
  await Promise.all(
    [...byBucket].map(async ([bucket, paths]) => {
      const { data, error } = await supabase.storage
        .from(bucket)
        .createSignedUrls([...new Set(paths)], REFRESHED_LINK_SECONDS);
      if (error) {
        console.error(`Could not re-sign links in bucket ${bucket}:`, error);
        return;
      }
      for (const item of data ?? []) {
        if (item.path && item.signedUrl && !item.error) {
          fresh.set(`${bucket}/${item.path}`, item.signedUrl);
        }
      }
    }),
  );

  const replacements = new Map<string, string>();
  for (const [link, { bucket, path }] of toRefresh) {
    const url = fresh.get(`${bucket}/${path}`);
    if (url) replacements.set(link, url);
  }
  return replacements;
}

export async function GET() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [requests, orders, rfps, liquidations] = await Promise.all([
      getAllRequests(supabase),
      getAllOrders(supabase),
      getRFPsWithOrderDetails(supabase),
      getLiquidatedRFPs(supabase),
    ]);

    const allRecords = [...requests, ...orders, ...rfps, ...liquidations];
    const replacements = await refreshSignedLinks(
      supabase,
      allRecords.flatMap(recordAttachments),
    );
    const attachments = (r: { supporting_documents?: string[] | null }) =>
      recordAttachments(r).map((link) => replacements.get(link) ?? link);

    const buffer = await buildWorkbook([
      {
        sheetName: "Requests",
        rows: requests,
        columns: requestExportColumns,
        attachments,
      },
      {
        sheetName: "Orders",
        rows: orders,
        columns: orderExportColumns,
        attachments,
      },
      {
        sheetName: "Requests for Payment",
        rows: rfps,
        columns: rfpExportColumns,
        attachments,
      },
      {
        sheetName: "Liquidations",
        rows: liquidations,
        columns: liquidationExportColumns,
        attachments,
      },
    ]);

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": XLSX_MIME_TYPE,
        "Content-Disposition": `attachment; filename="All_Records_${localDateStamp()}.xlsx"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Export all records failed:", error);
    return NextResponse.json(
      { error: "Failed to export records" },
      { status: 500 },
    );
  }
}
