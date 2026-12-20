import type { MarketDataset } from "./schema";
import singaporeBeauty from "./markets/singapore.beauty.json";
import thailandBeauty from "./markets/thailand.beauty.json";
import vietnamBeauty from "./markets/vietnam.beauty.json";

const DATASETS: Record<string, MarketDataset> = {
  "sg-beauty": singaporeBeauty as MarketDataset,
  "th-beauty": thailandBeauty as MarketDataset,
  "vn-beauty": vietnamBeauty as MarketDataset,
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
