import { useEffect, useState } from 'react';
import { CloudSun, Droplets, Wind, CloudRain, Search, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface ForecastDay {
  date: string;
  dayName: string;
  condition: string;
  maxTempC: number;
  minTempC: number;
  rainChance: number;
  humidity: number;
  windKph: number;
}

interface WeatherData {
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

export function WeatherModule() {
  const { user } = useAuth();
  const [queryLocation, setQueryLocation] = useState(user?.location || 'New Delhi');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchWeather(loc: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/weather?location=${encodeURIComponent(loc)}`);
      if (res.ok) {
        const data = (await res.json()) as WeatherData;
        setWeather(data);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchWeather(user?.location || 'New Delhi');
  }, [user?.location]);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <CloudSun className="w-5 h-5 text-brand-700" />
            <div>
              <h2 className="text-base font-bold text-stone-900">Five-Day Weather Forecast</h2>
              <p className="text-xs text-stone-500">Localised forecast &amp; spraying advisory</p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void fetchWeather(queryLocation);
            }}
            className="flex gap-2"
          >
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={queryLocation}
                onChange={(e) => setQueryLocation(e.target.value)}
                placeholder="City / District"
                className="pl-9 pr-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold transition"
            >
              Check
            </button>
          </form>
        </div>

        {loading || !weather ? (
          <div className="py-12 text-center text-sm text-stone-500">Loading forecast...</div>
        ) : (
          <div className="space-y-4">
            {weather.notice && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{weather.notice}</span>
              </div>
            )}

            <div className="rounded-2xl bg-gradient-to-r from-brand-700 to-emerald-800 text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-brand-100">
                  {weather.location} {weather.cached ? '• Cached' : ''}
                </p>
                <div className="flex items-baseline gap-3 mt-1">
                  <span className="text-4xl font-bold">{weather.current.tempC}°C</span>
                  <span className="text-sm text-brand-100">{weather.current.condition}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-1.5">
                  <Droplets className="w-4 h-4 text-brand-200" />
                  <span>Humidity {weather.current.humidity}%</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CloudRain className="w-4 h-4 text-brand-200" />
                  <span>Rain {weather.current.rainChance}%</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Wind className="w-4 h-4 text-brand-200" />
                  <span>Wind {weather.current.windKph} km/h</span>
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-brand-50 border border-brand-200 text-sm text-brand-900">
              <span className="font-semibold">Farm Advisory: </span>
              {weather.advisory}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {weather.forecast.map((day) => (
                <div
                  key={day.date}
                  className="p-3.5 rounded-xl border border-stone-200 bg-stone-50 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-sm font-bold text-stone-900">{day.dayName}</p>
                    <p className="text-[11px] text-stone-500">{day.date}</p>
                    <p className="text-xs text-stone-700 mt-2 font-medium">{day.condition}</p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-stone-200 flex items-center justify-between text-xs">
                    <span className="font-bold text-stone-900">
                      {day.maxTempC}° / {day.minTempC}°
                    </span>
                    <span className="text-blue-700 font-medium">{day.rainChance}% rain</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
