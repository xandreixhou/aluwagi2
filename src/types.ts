export type SupportedLanguage = 'tl' | 'ceb' | 'ilo' | 'en';

export interface CropInfo {
  id: string;
  name: string;
  scientificName: string;
  category: string;
  icon: string;
  idealSoil: string;
  growingDays: string;
  plantingSeason: string;
  waterRequirement: string;
  fertilizerSchedule: {
    stage: string;
    fertilizer: string;
  }[];
  commonPests: string[];
  commonDiseases: string[];
  naturalRemedies: string[];
  yieldPerHa: string;
  currentDAFarmgatePrice: number;
  currentRetailPrice: number;
  unit: string;
}

export interface MonthlyPestRisk {
  month: number;
  monthName: string;
  season: string;
  highRiskPests: {
    pestName: string;
    crop: string;
    riskLevel: 'Mababang Panganib' | 'Katamtaman' | 'Mataas' | 'Napakataas';
    symptoms: string;
    prevention: string;
    remedy: string;
  }[];
  farmingTip: string;
}

export interface MarketCommodity {
  id: string;
  commodity: string;
  category: string;
  unit: string;
  farmgatePrice: number;
  wholesalePrice: number;
  prevDayFarmgate: number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  advice: string;
  sellOrHold: 'SELL_NOW' | 'HOLD' | 'SELL_PARTIAL';
  markets: {
    marketName: string;
    price: number;
  }[];
  history30d: {
    date: string;
    price: number;
  }[];
}

export interface ProvinceLocation {
  name: string;
  region: string;
  island: 'Luzon' | 'Visayas' | 'Mindanao';
  lat: number;
  lon: number;
  keyCrops: string[];
  majorTradingPost: string;
  soilType: string;
}

export interface WeatherData {
  province: string;
  temperature: number;
  apparentTemperature: number;
  weatherCode: number;
  weatherDescription: string;
  precipitationProbability: number;
  precipitation: number;
  humidity: number;
  windSpeed: number;
  forecast7Days: {
    date: string;
    dayName: string;
    tempMax: number;
    tempMin: number;
    rainProb: number;
    weatherCode: number;
    condition: string;
  }[];
  farmingAdvice: string;
  typhoonAlert?: {
    signalLevel: number;
    name: string;
    warning: string;
  };
}

export interface AgentBreakdown {
  cropAdvisor?: {
    cropIdentified?: string;
    stage?: string;
    actionablePlan: string[];
    fertilizerDose?: string;
  };
  weatherAgent?: {
    currentWeatherNote: string;
    spraySafe: boolean;
    irrigationNeeded: boolean;
  };
  marketPriceAgent?: {
    currentPrice: string;
    recommendation: string;
    bestMarket: string;
  };
  pestDiseaseAgent?: {
    pestDetected?: string;
    riskAlert?: string;
    naturalRemedy?: string;
  };
  smsRelaySummary?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  language?: SupportedLanguage;
  photoUrl?: string;
  audioGeneratedUrl?: string;
  smsPreview?: string;
  agentBreakdown?: AgentBreakdown;
  activeAgents?: ('crop' | 'weather' | 'market' | 'pest' | 'sms')[];
}

export interface PestDiagnosisResult {
  pestOrDiseaseName: string;
  cropAffected: string;
  severity: 'Light / Bahagya' | 'Moderate / Katamtaman' | 'Severe / Malubha';
  confidenceScore: number;
  identifiedSymptoms: string[];
  immediateAction: string[];
  organicRemedies: string[];
  chemicalIPMOption: string;
  preventiveMeasures: string[];
  estimatedYieldLossRisk: string;
}

export interface FarmLogEntry {
  id: string;
  date: string;
  cropName: string;
  activityType: 'Pagtatanim (Planting)' | 'Pag-aabono (Fertilizer)' | 'Pag-spray (Pest/Weed)' | 'Pag-aani (Harvest)' | 'Gastos (Expense)' | 'Tala (Note)';
  details: string;
  amountOrQuantity?: string;
  costPhp?: number;
  harvestYieldKg?: number;
  earningsPhp?: number;
  location?: string;
}

export interface SMSRelayLog {
  id: string;
  phoneNumber: string;
  direction: 'inbound' | 'outbound';
  messageText: string;
  charCount: number;
  status: 'sent' | 'received' | 'queued' | 'simulated';
  timestamp: string;
  rawPayload?: any;
}
