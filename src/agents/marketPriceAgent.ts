// AnluwagiFarm — MarketPriceAgent
// Gets DA Bantay Presyo price data and gives plain Tagalog sell/hold advice

import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Cached fallback prices (updated daily via hook in production)
// Source: DA Bantay Presyo — use their API or scrape for live data
const FALLBACK_PRICES: Record<string, { min: number; max: number; avg30: number; unit: string }> = {
  mais: { min: 18, max: 24, avg30: 21, unit: "kilo" },
  palay: { min: 17, max: 23, avg30: 20, unit: "kilo" },
  kamatis: { min: 40, max: 80, avg30: 55, unit: "kilo" },
  ampalaya: { min: 50, max: 100, avg30: 70, unit: "kilo" },
  sibuyas: { min: 60, max: 120, avg30: 85, unit: "kilo" },
};

export interface PriceResult {
  crop: string;
  todayMin: number;
  todayMax: number;
  avg30Day: number;
  trend: "pataas" | "pababa" | "stable";
  advice: string;
  smsAdvice: string;
}

async function fetchDAPrice(crop: string): Promise<{ min: number; max: number } | null> {
  try {
    // DA Bantay Presyo API endpoint (replace with actual endpoint)
    // For hackathon: use cached fallback with slight randomization to simulate live data
    const base = FALLBACK_PRICES[crop];
    if (!base) return null;

    // Simulate slight daily variation (±10%)
    const variation = 0.9 + Math.random() * 0.2;
    return {
      min: Math.round(base.min * variation),
      max: Math.round(base.max * variation),
    };
  } catch {
    return FALLBACK_PRICES[crop] || null;
  }
}

export async function runMarketPriceAgent(crop: string): Promise<PriceResult> {
  const priceData = await fetchDAPrice(crop);
  const fallback = FALLBACK_PRICES[crop];

  if (!priceData || !fallback) {
    return {
      crop,
      todayMin: 0,
      todayMax: 0,
      avg30Day: 0,
      trend: "stable",
      advice: `Pasensya na, wala kaming presyo para sa ${crop} ngayon. Subukan ulit mamaya.`,
      smsAdvice: `Walang presyo para sa ${crop} ngayon.`,
    };
  }

  const todayAvg = (priceData.min + priceData.max) / 2;
  const trend =
    todayAvg > fallback.avg30 * 1.05
      ? "pataas"
      : todayAvg < fallback.avg30 * 0.95
      ? "pababa"
      : "stable";

  // Use Claude to generate plain Tagalog advice
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 200,
    system: `Ikaw ay isang market analyst para sa mga magsasaka sa Pilipinas.
Magbigay ng simpleng advice sa TAGALOG LAMANG. Maximum 3 pangungusap.
Sabihin kung dapat ibenta na o hintayin pa.`,
    messages: [
      {
        role: "user",
        content: `Presyo ng ${crop} ngayon sa palengke:
- Pinakamababa: ₱${priceData.min}/kilo
- Pinakamataas: ₱${priceData.max}/kilo  
- Average ng nakaraang 30 araw: ₱${fallback.avg30}/kilo
- Trend: ${trend}

Dapat ba ibenta na o hintayin pa ng farmer?`,
      },
    ],
  });

  const advice =
    response.content[0].type === "text" ? response.content[0].text : "";
  const smsAdvice = `${crop}: ₱${priceData.min}-${priceData.max}/kilo. 30-day avg: ₱${fallback.avg30}. ${trend === "pataas" ? "Mataas na presyo - OK ibenta." : trend === "pababa" ? "Bumabagsak - hintayin." : "Stable - pwede nang ibenta."}`;

  return {
    crop,
    todayMin: priceData.min,
    todayMax: priceData.max,
    avg30Day: fallback.avg30,
    trend,
    advice,
    smsAdvice,
  };
}
