// AnluwagiFarm — CropAdvisorAgent
// The main farming brain. Answers crop questions in Tagalog or Bisaya.

import Anthropic from "@anthropic-ai/sdk";
import cropData from "../data/crops.json";
import pestCalendar from "../data/pestCalendar.json";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface FarmerProfile {
  province: string;
  crop: string;
  language: "tagalog" | "bisaya";
  channel: "app" | "sms";
}

export interface AgentResponse {
  reply: string;
  smsVersion: string;
  intent: string;
  confidence: number;
}

function buildSystemPrompt(profile: FarmerProfile, month: number): string {
  const currentPests =
    pestCalendar[month.toString() as keyof typeof pestCalendar] || [];
  const cropInfo = cropData[profile.crop as keyof typeof cropData];
  const language = profile.language === "bisaya" ? "Bisaya" : "Tagalog";

  return `Ikaw si AnluwagiFarm AI — isang matulunging AI na kapitbahay na magsasaka sa Pilipinas.

MAHALAGA: Sumasagot ka PALAGI sa ${language}. Bawal ang English maliban sa scientific names ng peste o sakit.

KONTEKSTO NG FARMER:
- Probinsya: ${profile.province}
- Pananim: ${profile.crop}
- Kasalukuyang buwan: ${getMonthName(month)}
- Mga posibleng peste ngayong buwan: ${currentPests.join(", ") || "wala pa"}
${cropInfo ? `- Impormasyon sa ${profile.crop}: ${JSON.stringify(cropInfo)}` : ""}

MGA PATAKARAN:
1. Maximum 200 salita ang sagot
2. Huwag gumamit ng technical jargon — simple at malinaw lang
3. Palaging magbigay ng isang konkretong hakbang na magagawa ng farmer
4. Gumamit ng Filipino measurements: kilo, ektarya, piso
5. Kung hindi sigurado, sabihing "Hindi ko sigurado, pero..."
6. Maging mainit at magalang — tulad ng isang kapitbahay

FORMAT NG SAGOT:
- Direktang sagot (1-2 pangungusap)
- Bakit mahalaga ito (1 pangungusap)
- Isang hakbang na dapat gawin
- Optional: babala o tip`;
}

function getMonthName(month: number): string {
  const months = [
    "Enero",
    "Pebrero",
    "Marso",
    "Abril",
    "Mayo",
    "Hunyo",
    "Hulyo",
    "Agosto",
    "Setyembre",
    "Oktubre",
    "Nobyembre",
    "Disyembre",
  ];
  return months[month - 1] || "Hindi alam";
}

function detectLanguageCompliance(
  text: string,
  expectedLang: string
): boolean {
  // Simple heuristic: check for common English words that shouldn't appear
  const englishIndicators = [
    " the ",
    " is ",
    " are ",
    " you ",
    " your ",
    " this ",
    " that ",
    " with ",
    " for ",
    " and ",
  ];
  const englishCount = englishIndicators.filter((word) =>
    text.toLowerCase().includes(word)
  ).length;
  return englishCount < 3; // Allow some English technical terms
}

function createSMSVersion(fullReply: string): string {
  // Extract the most important sentence and trim to 155 chars
  const sentences = fullReply.split(/[.!?]/);
  let sms = sentences[0].trim();
  if (sms.length > 155) {
    sms = sms.substring(0, 152) + "...";
  }
  return sms;
}

export async function runCropAdvisor(
  message: string,
  profile: FarmerProfile,
  conversationHistory: { role: string; content: string }[] = []
): Promise<AgentResponse> {
  const currentMonth = new Date().getMonth() + 1;
  const systemPrompt = buildSystemPrompt(profile, currentMonth);

  const messages = [
    ...conversationHistory,
    { role: "user" as const, content: message },
  ];

  let reply = "";
  let attempts = 0;

  // Retry up to 2 times if language compliance fails
  while (attempts < 2) {
    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 500,
      system:
        attempts > 0
          ? systemPrompt +
            "\n\nPINAKAMAHALAGA: Tagalog LAMANG. Walang English."
          : systemPrompt,
      messages,
    });

    reply =
      response.content[0].type === "text" ? response.content[0].text : "";

    if (detectLanguageCompliance(reply, profile.language)) {
      break;
    }
    attempts++;
  }

  return {
    reply,
    smsVersion: createSMSVersion(reply),
    intent: detectIntent(message),
    confidence: 0.85,
  };
}

function detectIntent(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("itanim") || lower.includes("magtanim"))
    return "crop_recommendation";
  if (
    lower.includes("sakit") ||
    lower.includes("dilaw") ||
    lower.includes("namatay")
  )
    return "disease_diagnosis";
  if (lower.includes("presyo") || lower.includes("magkano"))
    return "price_query";
  if (lower.includes("panahon") || lower.includes("ulan")) return "weather";
  if (lower.includes("fertilizer") || lower.includes("abono"))
    return "fertilizer";
  return "general";
}
