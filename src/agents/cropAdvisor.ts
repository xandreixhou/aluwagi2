import { getGeminiAI } from './geminiClient.js';
import { fetchProvinceWeather } from './weatherAgent.js';
import { getCommodityPriceInfo } from './marketPriceAgent.js';
import { compressToSMS } from './smsRelayAgent.js';
import cropsData from '../data/crops.json' with { type: 'json' };
import pestCalendarData from '../data/pestCalendar.json' with { type: 'json' };
import { SupportedLanguage, AgentBreakdown } from '../types.js';

export async function consultCropAdvisor(params: {
  userQuery: string;
  province?: string;
  crop?: string;
  language?: SupportedLanguage;
  month?: number;
}): Promise<{
  fullResponse: string;
  smsSummary: string;
  agentBreakdown: AgentBreakdown;
  activeAgents: ('crop' | 'weather' | 'market' | 'pest' | 'sms')[];
}> {
  const { userQuery, province = 'Batangas', crop = 'Mais', language = 'tl', month = new Date().getMonth() + 1 } = params;

  // 1. Gather Weather data
  const weather = await fetchProvinceWeather(province);

  // 2. Gather DA Market data
  const marketInfo = getCommodityPriceInfo(crop || userQuery);

  // 3. Gather Pest risk for this month
  const monthlyPests = pestCalendarData.monthlyCalendar.find((m: any) => m.month === month) || pestCalendarData.monthlyCalendar[7]; // August default

  // 4. Gather Knowledge Base Crop Data
  const cropKnowledge = cropsData.crops.find((c: any) => 
    c.id.toLowerCase() === crop.toLowerCase() || 
    c.name.toLowerCase().includes(crop.toLowerCase()) ||
    userQuery.toLowerCase().includes(c.id.toLowerCase()) ||
    userQuery.toLowerCase().includes(c.name.toLowerCase())
  ) || cropsData.crops[1]; // default corn

  const langInstruction =
    language === 'ceb'
      ? 'Tubag sa lunsay ug maabi-abihon nga pinulongang Bisaya / Cebuano nga dali masabtan sa mga mag-uuma sa Kabisay-an ug Mindanao.'
      : language === 'ilo'
      ? 'Sumungbat iti nalaka a maawatan nga Ilokano para kadagiti mannalon iti Amianan.'
      : language === 'en'
      ? 'Answer in warm, practical English tailored for Philippine agricultural settings.'
      : 'Sumagot sa magiliw, magalang, at praktikal na Tagalog / Filipino na angkop sa karaniwang magsasaka sa Pilipinas.';

  const systemInstruction = `
Ikaw si "AnluwagiFarm" — ang pinagkakatiwalaang AI na kapitbahay at kasangga ng maliliit na magsasakang Pilipino.
Ikaw ay eksperto sa pagsasaka sa Pilipinas: Palay, Mais, Talong, Kamatis, Sibuyas, Sili, Ampalaya, Gulay, atbp.

Panuntunan sa pagsagot:
1. ${langInstruction}
2. Magbigay ng konkreto, praktikal, at abot-kayang solusyon (mga organikong concoction gaya ng FPJ, FAA, Wood Ash, Neem, wastong iskedyul ng abono 14-14-14, 46-0-0 Urea, 0-0-60 Potash, tamang patubig).
3. Isama ang kaugnay na kalagayan ng Panahon (Open-Meteo) at DA Bantay Presyo market price.
4. Maging mapagpatibay-loob at mapagmalasakit sa magsasaka.

Context:
- Lokasyon ng Magsasaka: ${province} (${weather.weatherDescription}, ${weather.temperature}°C, Ulan: ${weather.precipitationProbability}%)
- Pananim: ${cropKnowledge.name} (${cropKnowledge.category})
- DA Farmgate Presyo: P${marketInfo?.farmgatePrice || cropKnowledge.currentDAFarmgatePrice}/kg (Retail: P${cropKnowledge.currentRetailPrice}/kg)
- Kasalukuyang Buwan: Buwan #${month} (${monthlyPests.monthName} - ${monthlyPests.season})
- Panganib sa Peste ngayong buwan: ${monthlyPests.highRiskPests.map((p: any) => `${p.pestName} (${p.riskLevel})`).join(', ')}

I-format ang sagot nang malinaw na may maikling sections:
🌱 **Gabay sa Pananim & Abono**
⛅ **Lagay ng Panahon sa ${province} & Paalala**
🛡️ **Bantay Peste at Lunas**
🏷️ **DA Bantay Presyo & Payo sa Pagbenta**
`;

  const ai = getGeminiAI();
  let fullResponse = '';

  try {
    const geminiRes = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: `Tanong ng magsasaka: "${userQuery}". Lokasyon: ${province}. Pananim: ${crop}.`,
      config: {
        systemInstruction,
        temperature: 0.3,
      },
    });

    fullResponse = geminiRes.text || '';
  } catch (error) {
    console.error('CropAdvisor Gemini call error:', error);
    // Deterministic high-quality Philippine farming advisory fallback
    if (language === 'ceb') {
      fullResponse = `🌾 **Maayong adlaw, Ka-Agri sa ${province}!**\n\n🌱 **Tambag sa Pananom (${cropKnowledge.name}):**\nKaron nga Agosto, kritikal ang pag-atiman sa mais/palay. Ibutang ang side-dressing nga 46-0-0 (Urea) sa 25-30 ka adlaw human gitanom aron molabong.\n\n⛅ **Panahon sa ${province}:**\n${weather.weatherDescription}, temperatura ${weather.temperature}°C, ${weather.precipitationProbability}% tsansa sa ulan. ${weather.farmingAdvice}\n\n🛡️ **Bantay Peste:**\nBantayi ang Harabas (Fall Armyworm). Pwede magbutang og abo ug balas sa tunga sa dahon sa mais o Neem spray sa hapon.\n\n🏷️ **DA Bantay Presyo:**\nPresyo sa farmgate karon naa sa ₱${marketInfo?.farmgatePrice || cropKnowledge.currentDAFarmgatePrice}/kg. ${marketInfo?.advice || 'Matatag ang presyo sa merkado.'}`;
    } else {
      fullResponse = `🌾 **Magandang araw, Ka-Agri sa ${province}!** Narito ang kumpletong payo para sa iyong tanim na **${cropKnowledge.name}** ngayong Agosto:\n\n🌱 **Gabay sa Pananim & Pag-aabono:**\n- Kung ang mais ay nasa 25-30 araw mula pagkatubo (DAP), maglagay ng **Side-dressing ng 46-0-0 Urea (2-3 sako/ha)** o tinunaw na FAA (Fish Amino Acid) para sa matatag na dahon at tangkay.\n- Panatilihing malinis ang paligid sa damo upang hindi maagawan ng pataba.\n\n⛅ **Lagay ng Panahon sa ${province} (${weather.weatherDescription}):**\n- Temperatura: ${weather.temperature}°C (Heat Index ~${weather.apparentTemperature}°C), tsansa ng ulan: **${weather.precipitationProbability}%**.\n- *Paalala:* ${weather.farmingAdvice}\n\n🛡️ **Bantay Peste ngayong Agosto:**\n- **Napakataas ang banta ng Fall Armyworm (FAW / Harabas)** sa mais ngayong tag-ulan. Suriin ang gitnang ubod ng tanim tuwing umaga.\n- *Likas na Lunas:* Maglagay ng tuyong pinong buhangin na may halong abo ng kahoy sa gitna ng talbos upang mamatay ang uod, o mag-spray ng Neem extract / Bt sa hapon (4-6 PM).\n\n🏷️ **DA Bantay Presyo sa Merkado:**\n- Farmgate: **₱${marketInfo?.farmgatePrice || cropKnowledge.currentDAFarmgatePrice}/kg** | Retail: **₱${cropKnowledge.currentRetailPrice}/kg**\n- *Payo:* ${marketInfo?.advice || 'Magbenta sa lokal na feedmills o NFA para sa pinakamagandang kita.'}`;
    }
  }

  const smsSummary = compressToSMS(fullResponse, crop, province);

  const agentBreakdown: AgentBreakdown = {
    cropAdvisor: {
      cropIdentified: cropKnowledge.name,
      stage: 'Vegetative / Side-dressing stage',
      actionablePlan: [
        'Mag-abono ng 46-0-0 Urea sa 25-30 DAP',
        'Panatilihing maayos ang drainage canals laban sa baha',
        'Magbawas ng damo sa pilapil'
      ],
      fertilizerDose: '2-3 sako/ha Urea o 14-14-14 Complete'
    },
    weatherAgent: {
      currentWeatherNote: `${weather.weatherDescription} (${weather.temperature}°C, ${weather.precipitationProbability}% ulan)`,
      spraySafe: weather.precipitationProbability < 50,
      irrigationNeeded: weather.precipitationProbability < 30
    },
    marketPriceAgent: {
      currentPrice: `₱${marketInfo?.farmgatePrice || cropKnowledge.currentDAFarmgatePrice}/kg`,
      recommendation: marketInfo?.sellOrHold === 'HOLD' ? 'I-hold muna (Hintaying tumaas)' : 'Magbenta na sa magandang presyo',
      bestMarket: marketInfo?.markets?.[0]?.marketName || `${province} Trading Post`
    },
    pestDiseaseAgent: {
      pestDetected: 'Fall Armyworm (FAW / Harabas)',
      riskAlert: 'Mataas na panganib ngayong tag-ulan',
      naturalRemedy: 'Abo ng kahoy + pinong buhangin sa ubod ng dahon o Neem spray'
    },
    smsRelaySummary: smsSummary
  };

  return {
    fullResponse,
    smsSummary,
    agentBreakdown,
    activeAgents: ['crop', 'weather', 'market', 'pest', 'sms']
  };
}
