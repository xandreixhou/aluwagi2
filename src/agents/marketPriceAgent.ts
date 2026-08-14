import marketData from '../data/marketPrices.json' with { type: 'json' };
import { MarketCommodity } from '../types.js';

export function getMarketCommodities(): MarketCommodity[] {
  return marketData.commodities as MarketCommodity[];
}

export function getCommodityPriceInfo(cropQuery: string): MarketCommodity | undefined {
  const q = cropQuery.toLowerCase();
  const list = marketData.commodities as MarketCommodity[];
  return list.find((c) => {
    const name = c.commodity.toLowerCase();
    const id = c.id.toLowerCase();
    return name.includes(q) || id.includes(q) || (q.includes('palay') && id.includes('palay')) || (q.includes('mais') && id.includes('mais')) || (q.includes('talong') && id.includes('talong')) || (q.includes('kamatis') && id.includes('kamatis')) || (q.includes('sibuyas') && id.includes('sibuyas')) || (q.includes('sili') && id.includes('sili')) || (q.includes('ampalaya') && id.includes('ampalaya'));
  });
}

export function calculateProfitProjection(commodityId: string, harvestKg: number, costPerKg: number = 0) {
  const comm = (marketData.commodities as MarketCommodity[]).find(c => c.id === commodityId) || marketData.commodities[0] as MarketCommodity;
  const grossRevenue = harvestKg * comm.farmgatePrice;
  const estimatedCost = costPerKg > 0 ? (harvestKg * costPerKg) : (grossRevenue * 0.45); // ~45% production cost estimate
  const netIncome = grossRevenue - estimatedCost;

  return {
    commodityName: comm.commodity,
    farmgatePrice: comm.farmgatePrice,
    harvestKg,
    grossRevenue,
    estimatedCost,
    netIncome,
    sellOrHold: comm.sellOrHold,
    advice: comm.advice,
    markets: comm.markets
  };
}
