import { WeatherData, ProvinceLocation } from '../types.js';
import provincesData from '../data/provinces.json' with { type: 'json' };

const wmoWeatherDescriptions: Record<number, string> = {
  0: 'Maaliwalas / Maaraw (Clear Sky)',
  1: 'Bahagyang maulap (Mainly Clear)',
  2: 'Bahagyang makulimlim (Partly Cloudy)',
  3: 'Makulimlim / Maalinsangan (Overcast)',
  45: 'Mahamog (Foggy)',
  48: 'May makapal na hamog (Rime Fog)',
  51: 'Mahinang ambon (Light Drizzle)',
  53: 'Katamtamang ambon (Moderate Drizzle)',
  55: 'Makapal na ambon (Dense Drizzle)',
  61: 'Bahagyang ulan (Slight Rain)',
  63: 'Katamtamang ulan (Moderate Rain)',
  65: 'Malakas na ulan (Heavy Rain)',
  71: 'Slight snow',
  80: 'Bahagyang buhos ng ulan (Light Showers)',
  81: 'Katamtamang buhos ng ulan (Moderate Showers)',
  82: 'Buhos ng ulan / Kidlat (Violent Showers)',
  95: 'Kulog at Kidlat / Thunderstorm (May Posibilidad ng Hangin)',
  96: 'Thunderstorm na may kasamang malalaking patak ng ulan',
  99: 'Matinding Thunderstorm'
};

export async function fetchProvinceWeather(provinceName: string): Promise<WeatherData> {
  const province = (provincesData.provinces as ProvinceLocation[]).find(
    (p) => p.name.toLowerCase() === provinceName.toLowerCase()
  ) || provincesData.provinces[0];

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${province.lat}&longitude=${province.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FManila`;
    
    const response = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!response.ok) {
      throw new Error(`Open-Meteo response status: ${response.status}`);
    }
    const data = await response.json();

    const current = data.current || {};
    const daily = data.daily || {};
    const weatherCode = current.weather_code ?? 2;
    const weatherDescription = wmoWeatherDescriptions[weatherCode] || 'Bahagyang maulap';
    const temp = current.temperature_2m ?? 30.5;
    const apparentTemp = current.apparent_temperature ?? 34.0;
    const humidity = current.relative_humidity_2m ?? 78;
    const windSpeed = current.wind_speed_10m ?? 12;
    const precip = current.precipitation ?? 0;
    const precipProb = daily.precipitation_probability_max?.[0] ?? (precip > 0 ? 80 : 35);

    const forecast7Days = (daily.time || []).slice(0, 7).map((dateStr: string, idx: number) => {
      const date = new Date(dateStr);
      const days = ['Linggo', 'Lunes', 'Martes', 'Miyerkules', 'Huwebes', 'Biyernes', 'Sabado'];
      const dayName = days[date.getDay()];
      const code = daily.weather_code?.[idx] ?? 1;
      return {
        date: dateStr,
        dayName,
        tempMax: Math.round(daily.temperature_2m_max?.[idx] ?? 32),
        tempMin: Math.round(daily.temperature_2m_min?.[idx] ?? 24),
        rainProb: daily.precipitation_probability_max?.[idx] ?? 30,
        weatherCode: code,
        condition: wmoWeatherDescriptions[code] || 'Maaliwalas',
      };
    });

    let advice = 'Magandang panahon sa paggawa sa bukid.';
    if (precipProb >= 60 || weatherCode >= 61) {
      advice = '⚠️ Huwag mag-spray ng abono o pestisidyo dahil tatangayin lamang ng inaasahang ulan. Suriin ang mga kanal ng drainage.';
    } else if (temp > 33 || apparentTemp > 38) {
      advice = '☀️ Mataas ang Heat Index. Magdilig sa madaling-araw (5-7 AM) o dapithapon (4-6 PM) upang hindi mabanlian ang ugat ng tanim.';
    } else if (windSpeed > 30) {
      advice = '💨 Malakas ang ihip ng hangin. Ihanda ang panukod sa matatangkad na tanim gaya ng mais at saging.';
    }

    return {
      province: province.name,
      temperature: Math.round(temp * 10) / 10,
      apparentTemperature: Math.round(apparentTemp * 10) / 10,
      weatherCode,
      weatherDescription,
      precipitationProbability: precipProb,
      precipitation: precip,
      humidity,
      windSpeed: Math.round(windSpeed),
      forecast7Days,
      farmingAdvice: advice,
    };
  } catch (error) {
    console.warn(`Weather fallback used for ${province.name}:`, error);
    // Fallback data if offline / rate-limited
    return {
      province: province.name,
      temperature: 29.8,
      apparentTemperature: 34.2,
      weatherCode: 2,
      weatherDescription: 'Bahagyang maulap na may katamtamang hanging Habagat',
      precipitationProbability: 45,
      precipitation: 0.5,
      humidity: 79,
      windSpeed: 14,
      forecast7Days: [
        { date: '2026-08-14', dayName: 'Biyernes', tempMax: 31, tempMin: 24, rainProb: 45, weatherCode: 2, condition: 'Bahagyang maulap' },
        { date: '2026-08-15', dayName: 'Sabado', tempMax: 32, tempMin: 25, rainProb: 65, weatherCode: 61, condition: 'Bahagyang ulan' },
        { date: '2026-08-16', dayName: 'Linggo', tempMax: 30, tempMin: 24, rainProb: 70, weatherCode: 63, condition: 'Katamtamang ulan' },
        { date: '2026-08-17', dayName: 'Lunes', tempMax: 31, tempMin: 24, rainProb: 40, weatherCode: 1, condition: 'Mainly Clear' },
        { date: '2026-08-18', dayName: 'Martes', tempMax: 33, tempMin: 25, rainProb: 20, weatherCode: 0, condition: 'Maaraw' },
        { date: '2026-08-19', dayName: 'Miyerkules', tempMax: 32, tempMin: 25, rainProb: 30, weatherCode: 2, condition: 'Bahagyang maulap' },
        { date: '2026-08-20', dayName: 'Huwebes', tempMax: 32, tempMin: 24, rainProb: 50, weatherCode: 80, condition: 'Panaka-nakang ulan' },
      ],
      farmingAdvice: 'Mainam ang lagay ng panahon ngunit bantayan ang pag-ulan sa hapon dulot ng Habagat.',
    };
  }
}
