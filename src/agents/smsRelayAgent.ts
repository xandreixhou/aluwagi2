// AnluwagiFarm — SMSRelayAgent
// Receives SMS from farmers, routes to agents, sends back compressed reply
// Uses Semaphore PH API (Philippine SMS provider)

export interface SMSMessage {
  from: string; // farmer's phone number
  message: string;
  network?: string;
}

export interface SMSReply {
  to: string;
  message: string; // max 160 chars
  success: boolean;
}

// Compress any agent reply to SMS-safe length (160 chars)
export function compressToSMS(fullReply: string): string {
  // Remove markdown, extra whitespace
  let sms = fullReply
    .replace(/\*\*/g, "")
    .replace(/\n/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (sms.length <= 155) return sms;

  // Take first 2 sentences
  const sentences = sms.match(/[^.!?]+[.!?]+/g) || [];
  let compressed = "";
  for (const sentence of sentences) {
    if ((compressed + sentence).length <= 152) {
      compressed += sentence;
    } else break;
  }

  return compressed.trim() || sms.substring(0, 152) + "...";
}

// Send SMS via Semaphore PH
export async function sendSMS(to: string, message: string): Promise<boolean> {
  try {
    const compressed = compressToSMS(message);

    // Semaphore PH API
    const res = await fetch("https://api.semaphore.co/api/v4/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        apikey: process.env.SEMAPHORE_API_KEY,
        number: to,
        message: compressed,
        sendername: "ANLUWAGI", // Register this sender name with Semaphore
      }),
    });

    return res.ok;
  } catch (error) {
    console.error("SMS send failed:", error);
    return false;
  }
}

// Parse incoming SMS webhook from Semaphore
export function parseIncomingSMS(webhookBody: Record<string, string>): SMSMessage {
  return {
    from: webhookBody.number || webhookBody.from || "",
    message: webhookBody.message || webhookBody.body || "",
    network: webhookBody.network,
  };
}
