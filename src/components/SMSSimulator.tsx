import React, { useState, useEffect } from 'react';
import { SMSRelayLog } from '../types';
import { 
  Smartphone, 
  Send, 
  RefreshCw, 
  CheckCircle2, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Terminal, 
  MessageSquare,
  Sparkles,
  Info
} from 'lucide-react';

export const SMSSimulator: React.FC = () => {
  const [smsLogs, setSmsLogs] = useState<SMSRelayLog[]>([]);
  const [phoneNumber, setPhoneNumber] = useState('+639171234567');
  const [inboundText, setInboundText] = useState('Mais Batangas Agosto gagawin?');
  const [isSending, setIsSending] = useState(false);
  const [lastWebhookResponse, setLastWebhookResponse] = useState<any>(null);

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/sms-logs');
      if (res.ok) {
        const data = await res.json();
        setSmsLogs(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleSimulateInboundSMS = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inboundText.trim() || isSending) return;

    setIsSending(true);
    setLastWebhookResponse(null);

    try {
      // Simulate the exact Semaphore PH Webhook payload structure
      const semaphorePayload = {
        message_id: `sem_${Date.now()}`,
        user_id: 12345,
        user: phoneNumber,
        sender_name: 'FARMER_PH',
        message: inboundText,
        recipient: '0917-ANLUWAGI',
        timestamp: new Date().toISOString()
      };

      const res = await fetch('/api/sms-webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(semaphorePayload)
      });

      const data = await res.json();
      setLastWebhookResponse(data);
      await fetchLogs();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 rounded-2xl p-5 sm:p-6 text-white shadow-md border border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800 text-amber-300 text-xs font-semibold mb-2">
            <Smartphone className="w-3.5 h-3.5" />
            <span>Semaphore PH Two-Way SMS Gateway Simulator</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            SMS Relay para sa mga Magsasakang Walang Smartphone
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl">
            53% ng mga magsasaka ay gumagamit ng basic keypad phone. Ang AnluwagiFarm SMS Relay ay nagpapadala ng compressed advice na wala pang 160 characters sa pamamagitan ng Semaphore SMS webhook.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Feature Phone (Nokia Style) Simulator */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 text-slate-100 rounded-3xl p-6 border-4 border-slate-700 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 text-xs text-slate-400">
              <span className="font-mono font-bold text-amber-400">NOKIA 3310 / BASIC PHONE</span>
              <span>📶 SMART / GLOBE 2G</span>
            </div>

            {/* Simulated Phone Screen */}
            <div className="bg-[#8b956d] text-[#1a230f] font-mono p-4 rounded-xl shadow-inner border-2 border-[#7a845e] space-y-3 min-h-[220px] text-xs">
              <div className="flex justify-between items-center text-[10px] border-b border-[#7a845e] pb-1">
                <span>To: 2158-FARM (Semaphore)</span>
                <span>[1/1 MSG]</span>
              </div>

              <div className="space-y-2">
                <div className="bg-[#7f8963] p-2 rounded text-[11px]">
                  <strong className="block text-[9px] uppercase tracking-wider text-[#2e371d]">Inbound Text:</strong>
                  <span>"{inboundText}"</span>
                </div>

                {lastWebhookResponse?.reply && (
                  <div className="bg-[#9da87f] p-2.5 rounded text-[11px] border border-[#7a845e] animate-fadeIn">
                    <strong className="block text-[9px] uppercase tracking-wider text-[#1e2a0f]">Anluwagi SMS Reply:</strong>
                    <span className="font-bold">{lastWebhookResponse.reply}</span>
                    <div className="mt-1 text-[9px] text-[#33421e]">
                      Chars: {lastWebhookResponse.charCount} / 160 (Valid GSM-7)
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Inbound Simulator Controls */}
            <form onSubmit={handleSimulateInboundSMS} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Numero ng Magsasaka (Sender Phone):
                </label>
                <input
                  type="text"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Mensaheng Itetext ng Magsasaka:
                </label>
                <textarea
                  value={inboundText}
                  onChange={(e) => setInboundText(e.target.value)}
                  rows={2}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  placeholder="Hal. Mais Batangas Agosto gagawin?"
                />
              </div>

              <button
                id="send-sms-simulation-btn"
                type="submit"
                disabled={isSending || !inboundText.trim()}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold rounded-xl shadow flex items-center justify-center gap-2 transition-transform active:scale-95 text-xs"
              >
                {isSending ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
                    <span>Pinoproseso sa Semaphore Webhook...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Subukan ang Webhook (Simulate Inbound Text)</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Webhook Payload Inspector & Transaction Logs */}
        <div className="lg:col-span-7 space-y-5">
          {/* Live Semaphore Webhook Payload Inspector */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-600" />
                <span>Semaphore PH Webhook Protocol Inspector</span>
              </h3>
              <span className="text-[10px] font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                POST /api/sms-webhook
              </span>
            </div>

            <div className="bg-slate-950 text-emerald-400 p-3.5 rounded-xl font-mono text-[11px] overflow-x-auto leading-relaxed border border-slate-800">
              <span className="text-slate-500">// Simulated Webhook Payload received from Semaphore API:</span>
              <pre>
{`{
  "sender": "${phoneNumber}",
  "message": "${inboundText}",
  "gateway": "Semaphore PH",
  "endpoint": "https://anluwagi-farm.app/api/sms-webhook",
  "agent_compression": "ENABLED (<160 chars)"
}`}
              </pre>
            </div>
          </div>

          {/* SMS Transaction History */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                <span>Kasaysayan ng mga SMS Logs ({smsLogs.length})</span>
              </h3>
              <button
                onClick={fetchLogs}
                className="text-xs text-emerald-700 hover:text-emerald-900 font-semibold flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Refresh</span>
              </button>
            </div>

            <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto">
              {smsLogs.map((log) => (
                <div key={log.id} className="p-3.5 hover:bg-slate-50/80 transition-colors text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 ${
                        log.direction === 'inbound'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {log.direction === 'inbound' ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                        {log.direction === 'inbound' ? 'PUMASOK (Inbound)' : 'IPINADALA (Outbound)'}
                      </span>
                      <span className="font-mono text-slate-600 text-[11px]">{log.phoneNumber}</span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-400 text-[10px]">
                      <span>{log.charCount} chars</span>
                      <span>{log.timestamp}</span>
                    </div>
                  </div>

                  <p className="text-slate-800 font-mono text-[11px] bg-slate-50 p-2 rounded border border-slate-200/60 leading-relaxed">
                    {log.messageText}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
