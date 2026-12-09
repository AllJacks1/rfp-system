// Server-side record fetchers shared by the finance pages and the
// "Export All Records" route. Each takes a Supabase server client.
import type { LiquidationInterface, Order, Request } from "@/lib/interfaces";

async function getServiceRequests(supabase: any): Promise<Request[]> {
  const { data, error } = await supabase
    .from("service_requests")
    .select(
      `
      *,
      service_category:types(name),
      company:companies(name),
      department:departments(name),
      vehicle:vehicles(vehicle_id, plate_number, car_type, owners_first_name, owners_last_name),
      payment_method:payment_methods(name),
      requested_by:users(first_name, last_name)
    `,
    )
    .order("request_number", { ascending: true });

  if (error) {
    console.error("Error fetching requests:", error);
    return [];
  }

  const requests = data || [];

  // 1️⃣ Collect all file IDs
  const allFileIds = requests
    .flatMap((r: any) => r.supporting_documents || [])
    .filter(Boolean);

  let fileMap: Record<number, any> = {};

  if (allFileIds.length > 0) {
    const { data: files } = await supabase
      .from("files")
      .select("file_id, type, url")
      .in("file_id", allFileIds);

    fileMap = Object.fromEntries((files || []).map((f: any) => [f.file_id, f]));
  }

  // 2️⃣ Transform into your Request interface
  const flattened: Request[] = requests.map((r: any) => ({
    id: r.id,
    request_number: r.request_number,
    title: r.title,
    description: r.description,

    service_category: r.service_category?.name || "",
    priority_level: r.priority_level,

    company: r.company?.name || "",
    department: r.department?.name || "",

    preferred_date: r.preferred_date,
    expected_completion: r.expected_completion,

    preferred_vendor: r.preferred_vendor,
    contact_person: r.contact_person,

    required_by: r.required_by,

    payment_method: r.payment_method?.name || "",

    status: r.status,
    rejection_reason: r.rejection_reason || "",

    vehicle: r.vehicle || null,

    // convert file IDs → URLs
    supporting_documents: (r.supporting_documents || [])
      .map((id: number) => fileMap[id]?.url)
      .filter(Boolean),

    // normalize items
    items: (r.items || []).map((i: any) => ({
      name: i.name,
      description: i.description,
      unit: i.unit,
      quantity: String(i.quantity),
      unitPrice: String(i.unitPrice),
    })),

    // full name
    requested_by: r.requested_by
      ? `${r.requested_by.first_name} ${r.requested_by.last_name}`
      : "",
  }));

  return flattened;
}

async function getPurchaseRequests(supabase: any): Promise<Request[]> {
  const { data, error } = await supabase
    .from("purchase_requests")
    .select(
      `
      *,
      purchase_category:types(name),
      company:companies(name),
      department:departments(name),
      vehicle:vehicles(vehicle_id, plate_number, car_type, owners_first_name, owners_last_name),
      payment_method:payment_methods(name),
      requested_by:users(first_name, last_name)
    `,
    )
    .order("request_number", { ascending: true });

  if (error) {
    console.error("Error fetching requests:", error);
    return [];
  }

  const requests = data || [];

  // 1️⃣ Collect all file IDs
  const allFileIds = requests
    .flatMap((r: any) => r.supporting_documents || [])
    .filter(Boolean);

  let fileMap: Record<number, any> = {};

  if (allFileIds.length > 0) {
    const { data: files } = await supabase
      .from("files")
      .select("file_id, type, url")
      .in("file_id", allFileIds);

    fileMap = Object.fromEntries((files || []).map((f: any) => [f.file_id, f]));
  }

  // 2️⃣ Transform into your Request interface
  const flattened: Request[] = requests.map((r: any) => ({
    id: r.id,
    request_number: r.request_number,
    title: r.title,
    description: r.description,

    service_category: r.purchase_category?.name || "",
    priority_level: r.priority_level,

    company: r.company?.name || "",
    department: r.department?.name || "",

    preferred_date: r.preferred_date,
    expected_completion: r.expected_completion,

    preferred_vendor: r.preferred_vendor,
    contact_person: r.contact_person,

    required_by: r.required_by,

    payment_method: r.payment_method?.name || "",

    status: r.status,
    rejection_reason: r.rejection_reason || "",

    vehicle: r.vehicle || null,

    // convert file IDs → URLs
    supporting_documents: (r.supporting_documents || [])
      .map((id: number) => fileMap[id]?.url)
      .filter(Boolean),

    // normalize items
    items: (r.items || []).map((i: any) => ({
      name: i.name,
      description: i.description,
      unit: i.unit,
      quantity: String(i.quantity),
      unitPrice: String(i.unitPrice),
    })),

    // full name
    requested_by: r.requested_by
      ? `${r.requested_by.first_name} ${r.requested_by.last_name}`
      : "",
  }));

  return flattened;
}

export async function getAllRequests(supabase: any): Promise<Request[]> {
  const [serviceRequests, purchaseRequests] = await Promise.all([
    getServiceRequests(supabase),
    getPurchaseRequests(supabase),
  ]);

  const merged = [...serviceRequests, ...purchaseRequests];

  // optional sorting
  merged.sort((a, b) => Number(a.request_number) - Number(b.request_number));

  return merged;
}

async function getServiceOrders(supabase: any): Promise<Order[]> {
  const { data, error } = await supabase
    .from("service_orders")
    .select(
      `
      *,
      service_requests(
        *,
        service_category:types(name),
        company:companies(name),
        department:departments(name),
        vehicle:vehicles(vehicle_id, plate_number, car_type, owners_first_name, owners_last_name),
        payment_method:payment_methods(name),
        requested_by:users(first_name, last_name)
      ),
      order_prepared_by:users(first_name, last_name)
    `,
    )
    .order("order_number", { ascending: true });

  if (error) {
    console.error("Error fetching service orders:", error);
    return [];
  }

  const orders = data || [];

  // 1️⃣ Collect all file IDs from service_requests
  const allFileIds = orders
    .flatMap((o: any) => o.service_requests?.supporting_documents || [])
    .filter(Boolean);

  let fileMap: Record<number, any> = {};

  if (allFileIds.length > 0) {
    const { data: files } = await supabase
      .from("files")
      .select("file_id, type, url")
      .in("file_id", allFileIds);

    fileMap = Object.fromEntries((files || []).map((f: any) => [f.file_id, f]));
  }

  // 2️⃣ Flatten results
  const flattened: Order[] = orders.map((o: any) => {
    const r = o.service_requests;

    return {
      id: o.id,
      order_number: o.order_number,

      title: r?.title || "",
      description: r?.description || "",

      service_category: r?.service_category?.name || "",
      priority_level: r?.priority_level || "",

      company: r?.company?.name || "",
      department: r?.department?.name || "",

      preferred_date: r?.preferred_date || "",
      expected_completion: r?.expected_completion || "",

      preferred_vendor: r?.preferred_vendor || "",
      contact_person: r?.contact_person || "",

      required_by: r?.required_by || "",

      payment_method: r?.payment_method?.name || "",

      status: o.status,

      vehicle: r?.vehicle || null,

      requested_by: r?.requested_by
        ? `${r.requested_by.first_name} ${r.requested_by.last_name}`
        : "",

      order_prepared_by: o.order_prepared_by
        ? `${o.order_prepared_by.first_name} ${o.order_prepared_by.last_name}`
        : "",

      // convert file IDs → URLs
      supporting_documents: (r?.supporting_documents || [])
        .map((id: number) => fileMap[id]?.url)
        .filter(Boolean),

      // normalize items
      items: (r?.items || []).map((i: any) => ({
        name: i.name,
        description: i.description,
        unit: i.unit,
        quantity: String(i.quantity),
        unitPrice: String(i.unitPrice),
      })),

      journal_entries: o.journal_entries || [],
    };
  });

  return flattened;
}

async function getPurchaseOrders(supabase: any): Promise<Order[]> {
  const { data, error } = await supabase
    .from("purchase_orders")
    .select(
      `
      *,
      purchase_requests(
        *,
        purchase_category:types(name),
        company:companies(name),
        department:departments(name),
        vehicle:vehicles(vehicle_id, plate_number, car_type, owners_first_name, owners_last_name),
        payment_method:payment_methods(name),
        requested_by:users(first_name, last_name)
      ),
      order_prepared_by:users(first_name, last_name)
    `,
    )
    .order("order_number", { ascending: true });

  if (error) {
    console.error("Error fetching purchase orders:", error);
    return [];
  }

  const orders = data || [];

  // 1️⃣ Collect all file IDs from purchase_requests
  const allFileIds = orders
    .flatMap((o: any) => o.purchase_requests?.supporting_documents || [])
    .filter(Boolean);

  let fileMap: Record<number, any> = {};

  if (allFileIds.length > 0) {
    const { data: files } = await supabase
      .from("files")
      .select("file_id, type, url")
      .in("file_id", allFileIds);

    fileMap = Object.fromEntries((files || []).map((f: any) => [f.file_id, f]));
  }

  // 2️⃣ Flatten results
  const flattened: Order[] = orders.map((o: any) => {
    const r = o.purchase_requests;

    return {
      id: o.id,
      order_number: o.order_number,

      title: r?.title || "",
      description: r?.description || "",

      service_category: r?.purchase_category?.name || "",
      priority_level: r?.priority_level || "",

      company: r?.company?.name || "",
      department: r?.department?.name || "",

      preferred_date: r?.preferred_date || "",
      expected_completion: r?.expected_completion || "",

      preferred_vendor: r?.preferred_vendor || "",
      contact_person: r?.contact_person || "",

      required_by: r?.required_by || "",

      payment_method: r?.payment_method?.name || "",

      status: o.status,
      rejection_reason: o.rejection_reason || "",

      vehicle: r?.vehicle || null,

      requested_by: r?.requested_by
        ? `${r.requested_by.first_name} ${r.requested_by.last_name}`
        : "",

      order_prepared_by: o.order_prepared_by
        ? `${o.order_prepared_by.first_name} ${o.order_prepared_by.last_name}`
        : "",

      // convert file IDs → URLs
      supporting_documents: (r?.supporting_documents || [])
        .map((id: number) => fileMap[id]?.url)
        .filter(Boolean),

      // normalize items
      items: (r?.items || []).map((i: any) => ({
        name: i.name,
        description: i.description,
        unit: i.unit,
        quantity: String(i.quantity),
        unitPrice: String(i.unitPrice),
      })),

      journal_entries: o.journal_entries || [],
    };
  });

  return flattened;
}

export async function getAllOrders(supabase: any): Promise<Order[]> {
  const [serviceOrders, purchaseOrders] = await Promise.all([
    getServiceOrders(supabase),
    getPurchaseOrders(supabase),
  ]);

  const merged = [...serviceOrders, ...purchaseOrders];

  // optional sorting
  merged.sort((a, b) => Number(a.order_number) - Number(b.order_number));

  return merged;
}

export async function getRFPsWithOrderDetails(supabase: any) {
  // 1. Fetch RFPs
  const { data: rfps, error: rfpError } = await supabase.from(
    "requests_for_payment",
  ).select(`
      *,
      created_at
    `);

  if (rfpError) throw rfpError;
  if (!rfps?.length) return [];

  const orderNumbers = rfps.map((r: any) => r.order_number).filter(Boolean);

  // 2. Fetch Service Orders
  const { data: serviceOrders, error: serviceError } = await supabase
    .from("service_orders")
    .select(
      `
      order_number,
      service_request:service_request_id (
        id,
        description,
        vehicle:vehicles (
          plate_number,
          car_type,
          owners_first_name,
          owners_last_name
        ),
        company:companies(name)
      ),
      journal_entries
    `,
    )
    .in("order_number", orderNumbers);

  if (serviceError) throw serviceError;

  // 3. Fetch Purchase Orders
  const { data: purchaseOrders, error: purchaseError } = await supabase
    .from("purchase_orders")
    .select(
      `
      order_number,
      purchase_request:purchase_request_id (
        id,
        description,
        vehicle:vehicles (
          plate_number,
          car_type,
          owners_first_name,
          owners_last_name
        ),
        company:companies(name)
      ),
      journal_entries
    `,
    )
    .in("order_number", orderNumbers);

  if (purchaseError) throw purchaseError;

  // 4. Create lookup maps
  const serviceMap = new Map(
    (serviceOrders ?? []).map((o: any) => [o.order_number, o]),
  );

  const purchaseMap = new Map(
    (purchaseOrders ?? []).map((o: any) => [o.order_number, o]),
  );

  // 5. Merge everything
  const merged = rfps.map((rfp: any) => {
    const serviceOrder = serviceMap.get(rfp.order_number) as any;
    const purchaseOrder = purchaseMap.get(rfp.order_number) as any;

    const base = {
      ...rfp,
      order_type: null,
      description: null,
      vehicle: null,
      journal_entries: [],
    };

    if (serviceOrder) {
      return {
        ...base,
        order_type: "service",
        description: serviceOrder.service_request?.description ?? null,
        vehicle: serviceOrder.service_request?.vehicle ?? null,
        journal_entries: serviceOrder.journal_entries ?? [],
        company: serviceOrder.service_request?.company?.name ?? null,
      };
    }

    if (purchaseOrder) {
      return {
        ...base,
        order_type: "purchase",
        description: purchaseOrder.purchase_request?.description ?? null,
        vehicle: purchaseOrder.purchase_request?.vehicle ?? null,
        journal_entries: purchaseOrder.journal_entries ?? [],
        company: purchaseOrder.purchase_request?.company?.name ?? null, 
      };
    }

    return base;
  });

  // 6. Sorting (unchanged logic)
  merged.sort((a: any, b: any) => {
    const parseRFP = (num: string) => {
      const match = num?.match(/(\d{8})-(\d+)/);
      if (match) {
        return parseInt(match[1]) * 10000 + parseInt(match[2]);
      }
      return 0;
    };

    return parseRFP(a.rfp_number) - parseRFP(b.rfp_number);
  });

  return merged;
}

export async function getLiquidatedRFPs(
  supabase: any,
): Promise<LiquidationInterface[]> {
  try {
    // =========================
    // Helpers (safe + reusable)
    // =========================
    const normalizeJSON = (value: any) => {
      if (!value) return [];
      if (Array.isArray(value)) return value;
      if (typeof value === "string") {
        try {
          return JSON.parse(value);
        } catch {
          return [];
        }
      }
      return [];
    };

    // =========================
    // 1. Fetch liquidations
    // =========================
    const { data: liquidations, error: liquidationError } = await supabase
      .from("liquidations")
      .select("*")
      .order("liquidation_number", { ascending: true });

    if (liquidationError) throw liquidationError;
    if (!liquidations?.length) return [];

    // =========================
    // 2. Extract RFP IDs
    // =========================
    const rfpIds = [
      ...new Set(liquidations.map((l: any) => l.rfp_id).filter(Boolean)),
    ];

    if (!rfpIds.length) return liquidations;

    // =========================
    // 3. Fetch RFPs
    // =========================
    const { data: rfps, error: rfpError } = await supabase
      .from("requests_for_payment")
      .select("id, order_number, supporting_documents");

    if (rfpError) throw rfpError;
    if (!rfps?.length) {
      return liquidations.map((l: any) => ({
        ...l,
        supporting_documents: [],
        order_type: null,
        description: null,
        vehicle: null,
        journal_entries: [],
      }));
    }

    const rfpMap = new Map(rfps.map((r: any) => [r.id, r]));

    // =========================
    // 4. Extract order numbers
    // =========================
    const orderNumbers = [
      ...new Set(rfps.map((r: any) => r.order_number).filter(Boolean)),
    ];

    if (!orderNumbers.length) {
      return liquidations.map((l: any) => ({
        ...l,
        supporting_documents:
          (rfpMap.get(l.rfp_id) as any)?.supporting_documents ?? [],
        order_type: null,
        description: null,
        vehicle: null,
        journal_entries: [],
      }));
    }

    // =========================
    // 5. Fetch SO + PO in parallel
    // =========================
    const [
      { data: serviceOrders, error: serviceError },
      { data: purchaseOrders, error: purchaseError },
    ] = await Promise.all([
      supabase
        .from("service_orders")
        .select(
          `
          order_number,
          journal_entries,
          service_request:service_request_id (
            id,
            description,
            vehicle:vehicles (
              plate_number,
              car_type,
              owners_first_name,
              owners_last_name
            )
          )
        `,
        )
        .in("order_number", orderNumbers),

      supabase
        .from("purchase_orders")
        .select(
          `
          order_number,
          journal_entries,
          purchase_request:purchase_request_id (
            id,
            description,
            vehicle:vehicles (
              plate_number,
              car_type,
              owners_first_name,
              owners_last_name
            )
          )
        `,
        )
        .in("order_number", orderNumbers),
    ]);

    if (serviceError) throw serviceError;
    if (purchaseError) throw purchaseError;

    // =========================
    // 6. Build lookup maps
    // =========================
    const serviceMap = new Map(
      (serviceOrders ?? []).map((o: any) => [o.order_number, o]),
    );

    const purchaseMap = new Map(
      (purchaseOrders ?? []).map((o: any) => [o.order_number, o]),
    );

    // =========================
    // 7. Enrich RFPs
    // =========================
    const rfpLookup = new Map<number, any>();

    for (const rfp of rfps) {
      const serviceOrder = serviceMap.get(rfp.order_number) as any;
      const purchaseOrder = purchaseMap.get(rfp.order_number) as any;

      const soEntries = normalizeJSON(serviceOrder?.journal_entries);
      const poEntries = normalizeJSON(purchaseOrder?.journal_entries);

      const enriched = {
        supporting_documents: rfp.supporting_documents ?? [],

        order_type: serviceOrder
          ? "service_order"
          : purchaseOrder
            ? "purchase_order"
            : null,

        description:
          serviceOrder?.service_request?.description ??
          purchaseOrder?.purchase_request?.description ??
          null,

        vehicle:
          serviceOrder?.service_request?.vehicle ??
          purchaseOrder?.purchase_request?.vehicle ??
          null,

        // ✅ SAFE MERGE (SO + PO)
        journal_entries: [...soEntries, ...poEntries],
      };

      rfpLookup.set(rfp.id, enriched);
    }

    // =========================
    // 8. Merge into liquidations
    // =========================
    return liquidations.map((liquidation: any) => {
      const enriched = rfpLookup.get(liquidation.rfp_id);

      return {
        ...liquidation,
        supporting_documents: enriched?.supporting_documents ?? [],

        order_type: enriched?.order_type ?? null,
        description: enriched?.description ?? null,
        vehicle: enriched?.vehicle ?? null,
        journal_entries: enriched?.journal_entries ?? [],
      };
    });
  } catch (error) {
    console.error("Error fetching liquidated RFPs:", error);
    return [];
  }
}
