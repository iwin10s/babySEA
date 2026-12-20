import "server-only";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/serviceClient";

export const NewBusinessProfileSchema = z.object({
  home_market: z.string().min(1).default("Malaysia"),
  service_format: z.enum(["standalone_store", "spa_treatment_counter", "franchise_kiosk", "ecommerce_pickup"]),
  product_category: z.enum(["skincare", "haircare", "cosmetics_makeup", "spa_wellness_services"]),
  price_positioning: z.enum(["value", "mid", "premium", "specialty"]),
  capital_available_sgd: z.number().nonnegative(),
  monthly_revenue_sgd: z.number().nonnegative(),
  priority: z.enum(["fastest_time_to_market", "lowest_cost", "largest_market", "easiest_regulation"]),
});

export type NewBusinessProfileInput = z.infer<typeof NewBusinessProfileSchema>;

export interface BusinessProfileRow extends NewBusinessProfileInput {
  id: string;
  user_id: string;
  sector: string;
  created_at: string;
}

/**
 * Every function here takes `userId` explicitly and filters by it — this module IS the
 * tenant-isolation boundary, since the underlying table has RLS disabled. Callers must
 * always source `userId` from an authenticated session (serverClient.ts), never from
 * client-supplied input.
 */

export async function listBusinessProfilesForUser(userId: string): Promise<BusinessProfileRow[]> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("business_profiles")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as BusinessProfileRow[];
}

export async function createBusinessProfileForUser(userId: string, input: NewBusinessProfileInput): Promise<BusinessProfileRow> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("business_profiles")
    .insert({ ...input, user_id: userId })
    .select("*")
    .single();

  if (error) throw error;
  return data as BusinessProfileRow;
}
