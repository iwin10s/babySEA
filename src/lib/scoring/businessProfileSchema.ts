import { z } from "zod";

export const BusinessProfileSchema = z.object({
  sector: z.enum(["fnb", "other"]),
  home_market: z.string().min(1),
  format: z.enum(["cafe", "quick_service"]),
  price_tier: z.enum(["value", "mid", "premium", "specialty"]),
  capital_available_sgd: z.number().nonnegative(),
  monthly_revenue_sgd: z.number().nonnegative(),
  priority: z.enum(["fastest_time_to_market", "lowest_cost", "largest_market", "easiest_regulation"]),
});
