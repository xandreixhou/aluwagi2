// AnluwagiFarm — WeatherAgent
// Fetches weather for farmer's province and translates to farming advice in Tagalog

import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Province to coordinates mapping (PH provinces)
const PROVINCE_COORDS: Record<string, { lat: number; lon: number }> = {
  Batangas: { lat: 13.7565, lon: 121.0583 },
  Bukidnon: { lat: 8.0515, lon: 124.9229 },
  Isabela: { lat: 16.9754, lon: 121.8107 },
  "Nueva Ecija": { lat: 15.5784, lon: 120.9741 },
  "South Cotabato": { lat: 6.2022, lon: 124.8458 },
  Cebu: { lat: 10.3157, lon: 123.8854 },
  Davao: { lat: 7.1907, lon: 125.4553 },
  Pampanga: { lat: 15.0794, lon: 120.62 },
  Laguna: { lat: 14.2691, lon: 121.4113 },
  // Add more provinces as needed
};

export interface WeatherSummary {
  province: string;
  condition: string;
  rainChance: number;
  farmingAdvice: string;
  warning: string | null;
}

async function fetchWeather(
  lat: number,
  lon: number
): Promise<{ condition: string; rainChance: number; description: string }> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=precipitation_probability_max,weathercode&timezone=Asia%2FManila&forecast_days=3`;
    const res = await fetch(url);
    const data = await res.json();

    const rainChance = data.daily?.precipitation_probability_max?.[0] ?? 0;
    const weatherCode = data.daily?.weathercode?.[0] ?? 0;

    let condition = "maliwanag";
    if (weatherCode >= 80) condition = "malakas na ulan";
    else if (weatherCode >= 61) condition = "may ulan";
    else if (weatherCode >= 51) condition = "ambon";
    else if (weatherCode >= 2) condition = "maulap";

    return { condition, rainChance, description: `${rainChance}% chance ng ulan` };
  } catch {
    return { condition: "hindi makunan", rainChance: 0, description: "" };
  }
}

export async function runWeatherAgent(
  province: string,
  crop: string
): Promise<WeatherSummary> {
  const coords = PROVINCE_COORDS[province] || PROVINCE_COORDS["Batangas"];
  const weather = await fetchWeather(coords.lat, coords.lon);

  // Use Claude to translate weather into farming advice
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 300,
    system: `Ikaw ay isang expert na magsasaka sa Pilipinas. 
Gawa ka ng farming advice batay sa weather data. 
SUMAGOT SA TAGALOG LAMANG. Maximum 3 pangungusap.`,
    messages: [
      {
        role: "user",
        content: `Panahon bukas sa ${province}: ${weather.condition}, ${weather.rainChance}% chance ng ulan.
Pananim: ${crop}.
Ano ang dapat gawin ng farmer bukas? May babala ba?`,
      },
    ],
  });

  const advice =
    response.content[0].type === "text" ? response.content[0].text : "";

  // Detect if we should issue a warning
  const warning =
    weather.rainChance > 70
      ? `⚠️ Malakas na ulan bukas (${weather.rainChance}%). Huwag mag-spray ng pesticide.`
      : null;

  return {
    province,
    condition: weather.condition,
    rainChance: weather.rainChance,
    farmingAdvice: advice,
    warning,
  };
}
