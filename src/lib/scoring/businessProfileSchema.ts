import { z } from "zod";

export const BusinessProfileSchema = z.object({
  sector: z.enum(["beauty_personal_care", "other"]),
  home_market: z.string().min(1),
  service_format: z.enum(["standalone_store", "spa_treatment_counter", "franchise_kiosk", "ecommerce_pickup"]),
  product_category: z.enum(["skincare", "haircare", "cosmetics_makeup", "spa_wellness_services"]),
  price_positioning: z.enum(["value", "mid", "premium", "specialty"]),
  capital_available_sgd: z.number().nonnegative(),
  monthly_revenue_sgd: z.number().nonnegative(),
  priority: z.enum(["fastest_time_to_market", "lowest_cost", "largest_market", "easiest_regulation"]),
});
