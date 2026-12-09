import ReviewOrder from "@/app/components/review-orders/ReviewOrder";
import { createClient } from "@/lib/supabase/server";
import { getAllOrders } from "@/lib/data/records";

async function getUnits(supabase: any) {
  const { data, error } = await supabase
    .from("units")
    .select("unit_id, name")
    .order("name", { ascending: true });

  if (error) {
    console.error("Error fetching units:", error);
    return [];
  }

  return data || [];
}

export default async function ReviewOrdersPage() {
  const supabase = await createClient();

  const orders = await getAllOrders(supabase);
  const units = await getUnits(supabase);

  return (
    <div>
      <ReviewOrder orders={orders} units={units} />
    </div>
  );
}
