import { SMSRelayLog } from '../types.js';

// In-memory log of SMS transactions for simulation & demonstration
const smsLogs: SMSRelayLog[] = [
  {
    id: 'sms_001',
    phoneNumber: '+639171234567',
    direction: 'inbound',
    messageText: 'Mais Batangas Agosto gagawin?',
    charCount: 29,
    status: 'received',
    timestamp: '2026-08-14 07:15 AM'
  },
  {
    id: 'sms_002',
    phoneNumber: '+639171234567',
    direction: 'outbound',
    messageText: '🌾Anluwagi: Batangas Mais. Bantayan Harabas uod (lagyan buhangin+abo ubod). Huwag mag-spray kpg umuulan. DA Farmgate P18.20/kg. Mag-side dress Urea 30DAP.',
    charCount: 156,
    status: 'sent',
    timestamp: '2026-08-14 07:16 AM'
  }
];

export function compressToSMS(fullText: string, crop: string = 'Pananim', province: string = 'PH'): string {
  // Compress to under 160 characters while keeping essential advice
  let clean = fullText
    .replace(/[\n\r]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/[#*`_]/g, '')
    .trim();

  // If already short, return with header
  if (clean.length <= 145) {
    return `🌾Anluwagi (${crop}): ${clean}`;
  }

  // Smart truncation / compression
  const prefix = `🌾Anluwagi: `;
  const allowedLength = 158 - prefix.length;
  let truncated = clean.slice(0, allowedLength);
  const lastPeriod = truncated.lastIndexOf('.');
  if (lastPeriod > 80) {
    truncated = truncated.slice(0, lastPeriod + 1);
  }
  return `${prefix}${truncated}`;
}

export function logSMS(log: Omit<SMSRelayLog, 'id' | 'timestamp'>): SMSRelayLog {
  const newEntry: SMSRelayLog = {
    ...log,
    id: `sms_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
  };
  smsLogs.unshift(newEntry);
  return newEntry;
}

export function getSMSLogs(): SMSRelayLog[] {
  return smsLogs;
}

/**
 * Parses inbound Semaphore PH SMS Webhook payload format
 * Semaphore sends: { message_id, user_id, user, sender_name, message, recipient, timestamp }
 */
export function parseSemaphoreInbound(body: any): { phoneNumber: string; message: string } {
  const phoneNumber = body.user || body.sender || body.from || body.recipient || '+639170000000';
  const message = body.message || body.text || body.content || '';
  return { phoneNumber, message };
}
