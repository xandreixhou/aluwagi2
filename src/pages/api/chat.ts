// AnluwagiFarm — Main Chat API Route
// Orchestrates CropAdvisor, Weather, and MarketPrice agents

import type { NextApiRequest, NextApiResponse } from "next";
import { runCropAdvisor, FarmerProfile } from "../../agents/cropAdvisor";
import { runWeatherAgent } from "../../agents/weatherAgent";
import { runMarketPriceAgent } from "../../agents/marketPriceAgent";

interface ChatRequest {
  message: string;
  farmerProfile: FarmerProfile;
  conversationHistory?: { role: string; content: string }[];
}

interface ChatResponse {
  reply: string;
  smsVersion: string;
  weatherAlert?: string;
  priceUpdate?: string;
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ChatResponse>
) {
  if (req.method !== "POST") {
    return res.status(405).json({ reply: "", smsVersion: "", error: "Method not allowed" });
  }

  const { message, farmerProfile, conversationHistory = [] }: ChatRequest = req.body;

  if (!message || !farmerProfile) {
    return res.status(400).json({
      reply: "Pasensya na, may problema sa iyong mensahe. Subukan ulit.",
      smsVersion: "Error sa mensahe. Subukan ulit.",
      error: "Missing required fields",
    });
  }

  try {
    // Detect intent to decide which agents to call
    const lower = message.toLowerCase();
    const needsWeather =
      lower.includes("panahon") ||
      lower.includes("ulan") ||
      lower.includes("magtanim") ||
      lower.includes("itanim");
    const needsPrice =
      lower.includes("presyo") ||
      lower.includes("magkano") ||
      lower.includes("ibenta") ||
      lower.includes("market");

    // Always run CropAdvisor — it's the core
    const [cropResponse, weatherResponse, priceResponse] = await Promise.all([
      runCropAdvisor(message, farmerProfile, conversationHistory),
      needsWeather ? runWeatherAgent(farmerProfile.province, farmerProfile.crop) : null,
      needsPrice ? runMarketPriceAgent(farmerProfile.crop) : null,
    ]);

    // Build the combined reply
    let fullReply = cropResponse.reply;
    let weatherAlert: string | undefined;
    let priceUpdate: string | undefined;

    if (weatherResponse) {
      weatherAlert = weatherResponse.warning || weatherResponse.farmingAdvice;
    }

    if (priceResponse) {
      priceUpdate = priceResponse.advice;
    }

    // Build SMS version combining all relevant info
    const smsParts = [cropResponse.smsVersion];
    if (weatherResponse?.warning) smsParts.push(weatherResponse.warning);
    if (priceResponse?.smsAdvice) smsParts.push(priceResponse.smsAdvice);
    const smsVersion = smsParts.join(" ").substring(0, 155);

    return res.status(200).json({
      reply: fullReply,
      smsVersion,
      weatherAlert,
      priceUpdate,
    });
  } catch (error) {
    console.error("Agent error:", error);
    return res.status(500).json({
      reply:
        "Pasensya na, may problema sa aming sistema. Subukan ulit pagkatapos ng ilang minuto.",
      smsVersion: "Error sa sistema. Subukan ulit mamaya.",
      error: "Agent failed",
    });
  }
}
