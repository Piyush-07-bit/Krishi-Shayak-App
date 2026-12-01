export interface ForecastDay {
  date: string;
  dayName: string;
  condition: string;
  maxTempC: number;
  minTempC: number;
  rainChance: number;
  humidity: number;
  windKph: number;
}

export interface WeatherResponsePayload {
  location: string;
  current: {
    tempC: number;
    condition: string;
    humidity: number;
    rainChance: number;
    windKph: number;
  };
  forecast: ForecastDay[];
  advisory: string;
  isLive: boolean;
  cached: boolean;
  notice?: string;
}

const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes cache (Section 5.4.3)
const weatherCache = new Map<string, { timestamp: number; data: WeatherResponsePayload }>();

function getAdvisory(forecast: ForecastDay[], humidity: number): string {
  const rainyDay = forecast.find((d) => d.rainChance >= 50);
  if (rainyDay) {
    return `Rain likely on ${rainyDay.dayName} (${rainyDay.rainChance}% chance). Postpone pesticide spraying and ensure field drainage.`;
  }
  if (humidity >= 80) {
    return 'High humidity detected. Monitor crops closely for fungal diseases like blight or rust.';
  }
  return 'Weather looks favourable for field operations. Prefer early morning or evening for irrigation.';
}

function buildSampleWeather(location: string): WeatherResponsePayload {
  const now = new Date();
  const conditions = ['Partly cloudy', 'Sunny', 'Light rain', 'Cloudy', 'Sunny'];
  const maxTemps = [29, 30, 27, 28, 31];
  const minTemps = [20, 21, 19, 19, 20];
  const rains = [10, 5, 65, 25, 10];
  const humidities = [62, 55, 78, 68, 54];
  const winds = [11, 9, 15, 12, 10];

  const forecast: ForecastDay[] = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    return {
      date: d.toISOString().slice(0, 10),
      dayName: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      condition: conditions[i],
      maxTempC: maxTemps[i],
      minTempC: minTemps[i],
      rainChance: rains[i],
      humidity: humidities[i],
      windKph: winds[i],
    };
  });

  return {
    location,
    current: {
      tempC: forecast[0].maxTempC,
      condition: forecast[0].condition,
      humidity: forecast[0].humidity,
      rainChance: forecast[0].rainChance,
      windKph: forecast[0].windKph,
    },
    forecast,
    advisory: getAdvisory(forecast, forecast[0].humidity),
    isLive: false,
    cached: false,
    notice: 'Illustrative 5-day forecast shown (configure WEATHER_API_KEY for live WeatherAPI data).',
  };
}

export async function getFiveDayWeather(rawLocation?: string): Promise<WeatherResponsePayload> {
  const location = (rawLocation || 'New Delhi').trim();
  const cacheKey = location.toLowerCase();

  const existing = weatherCache.get(cacheKey);
  if (existing && Date.now() - existing.timestamp < CACHE_TTL_MS) {
    return { ...existing.data, cached: true };
  }

  const apiKey = process.env.WEATHER_API_KEY?.trim();
  if (!apiKey) {
    const sample = buildSampleWeather(location);
    weatherCache.set(cacheKey, { timestamp: Date.now(), data: sample });
    return sample;
  }

  try {
    const url = `https://api.weatherapi.com/v1/forecast.json?key=${encodeURIComponent(
      apiKey
    )}&q=${encodeURIComponent(location)}&days=5&aqi=no&alerts=no`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`WeatherAPI status ${res.status}`);
    }
    const json = (await res.json()) as {
      location: { name: string; region?: string };
      current: { temp_c: number; condition: { text: string }; humidity: number; wind_kph: number };
      forecast: {
        forecastday: Array<{
          date: string;
          day: {
            maxtemp_c: number;
            mintemp_c: number;
            daily_chance_of_rain: number;
            avghumidity: number;
            maxwind_kph: number;
            condition: { text: string };
          };
        }>;
      };
    };

    const forecast: ForecastDay[] = json.forecast.forecastday.map((fd) => {
      const d = new Date(fd.date);
      return {
        date: fd.date,
        dayName: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        condition: fd.day.condition.text,
        maxTempC: Math.round(fd.day.maxtemp_c),
        minTempC: Math.round(fd.day.mintemp_c),
        rainChance: fd.day.daily_chance_of_rain,
        humidity: Math.round(fd.day.avghumidity),
        windKph: Math.round(fd.day.maxwind_kph),
      };
    });

    const payload: WeatherResponsePayload = {
      location: json.location.name,
      current: {
        tempC: Math.round(json.current.temp_c),
        condition: json.current.condition.text,
        humidity: json.current.humidity,
        rainChance: forecast[0]?.rainChance ?? 0,
        windKph: Math.round(json.current.wind_kph),
      },
      forecast,
      advisory: getAdvisory(forecast, json.current.humidity),
      isLive: true,
      cached: false,
    };

    weatherCache.set(cacheKey, { timestamp: Date.now(), data: payload });
    return payload;
  } catch (err) {
    console.error('WeatherAPI fallback:', err);
    const sample = buildSampleWeather(location);
    return {
      ...sample,
      notice: 'WeatherAPI could not be reached. Showing illustrative 5-day forecast.',
    };
  }
}
