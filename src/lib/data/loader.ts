import type { MarketDataset } from "./schema";
import singaporeFnb from "./markets/singapore.fnb.json";
import thailandFnb from "./markets/thailand.fnb.json";
import vietnamFnb from "./markets/vietnam.fnb.json";

const DATASETS: Record<string, MarketDataset> = {
  "sg-fnb": singaporeFnb as MarketDataset,
  "th-fnb": thailandFnb as MarketDataset,
  "vn-fnb": vietnamFnb as MarketDataset,
};

export const ALL_MARKET_IDS = Object.keys(DATASETS) as Array<keyof typeof DATASETS>;

export function getAllMarketDatasets(): MarketDataset[] {
  return ALL_MARKET_IDS.map((id) => DATASETS[id]);
}

export function getMarketDataset(marketId: string): MarketDataset {
  const dataset = DATASETS[marketId];
  if (!dataset) {
    throw new Error(`Unknown market_id: ${marketId}`);
  }
  return dataset;
}

export function hasMarketDataset(marketId: string): boolean {
  return marketId in DATASETS;
}
