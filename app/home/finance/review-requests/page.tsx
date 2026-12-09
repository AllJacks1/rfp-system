import ReviewRequest from "@/app/components/review-requests/ReviewRequest";
import { createClient } from "@/lib/supabase/server";
import { getAllRequests } from "@/lib/data/records";

export default async function ReviewRequestsPage() {
  const supabase = await createClient();

  const requests = await getAllRequests(supabase);

  return (
    <div>
      <ReviewRequest requests={requests} />
    </div>
  );
}
