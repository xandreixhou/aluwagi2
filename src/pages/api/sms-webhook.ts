// AnluwagiFarm — SMS Webhook
// Receives incoming SMS from Semaphore, routes to agents, replies via SMS

import type { NextApiRequest, NextApiResponse } from "next";
import { runCropAdvisor } from "../../agents/cropAdvisor";
import { parseIncomingSMS, sendSMS } from "../../agents/smsRelayAgent";

// In production: store farmer profiles in a database
// For hackathon: use a simple in-memory store keyed by phone number
const farmerProfiles: Record<string, { province: string; crop: string; language: "tagalog" | "bisaya" }> = {};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();

  const incoming = parseIncomingSMS(req.body);
  const { from, message } = incoming;

  if (!from || !message) return res.status(400).end();

  // Check if farmer has a registered profile
  const profile = farmerProfiles[from];

  // If no profile: start onboarding via SMS
  if (!profile) {
    await sendSMS(
      from,
      "Maligayang pagdating sa AnluwagiFarm! I-text: REGISTER [probinsya] [pananim] — hal: REGISTER Batangas mais"
    );
    return res.status(200).end();
  }

  // Handle REGISTER command
  if (message.toUpperCase().startsWith("REGISTER")) {
    const parts = message.split(" ");
    if (parts.length >= 3) {
      farmerProfiles[from] = {
        province: parts[1],
        crop: parts[2].toLowerCase(),
        language: "tagalog",
      };
      await sendSMS(from, `Registered! Probinsya: ${parts[1]}, Pananim: ${parts[2]}. Tanungin mo na ako!`);
    }
    return res.status(200).end();
  }

  // Route to CropAdvisor
  try {
    const response = await runCropAdvisor(message, {
      ...profile,
      channel: "sms",
    });
    await sendSMS(from, response.smsVersion);
  } catch {
    await sendSMS(from, "Pasensya na, may error. Subukan ulit mamaya.");
  }

  return res.status(200).end();
}
