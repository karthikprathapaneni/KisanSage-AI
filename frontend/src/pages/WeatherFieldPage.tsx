import React, { useState } from 'react';
import {
  CloudSun,
  Search,
  MapPin,
  Thermometer,
  Droplets,
  Wind,
  CloudRain,
  AlertTriangle,
  Info,
  Calendar,
  Compass
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { WeatherData } from '../types';

export const WeatherFieldPage: React.FC = () => {
  const { weather: initialWeather } = useApp();
  const [weather, setWeather] = useState<WeatherData | null>(initialWeather);
  const [searchLocation, setSearchLocation] = useState<string>('Amaravati, Guntur');
  const [loading, setLoading] = useState<boolean>(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchLocation.trim()) return;
    setLoading(true);
    try {
      const data = await api.getWeather(undefined, undefined, searchLocation);
      setWeather(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUseDeviceLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const data = await api.getWeather(
            pos.coords.latitude,
            pos.coords.longitude,
            'My Current Field Coordinates'
          );
          setWeather(data);
          setSearchLocation(`${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`);
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        setLoading(false);
        alert('Could not access device location. Using default Amaravati coordinates.');
      }
    );
  };

  const forecastChartData = weather
    ? weather.forecast.map((f) => ({
        date: f.date.substring(5), // MM-DD
        maxTemp: f.max_temp_c,
        minTemp: f.min_temp_c,
        rain: f.precipitation_sum_mm
      }))
    : [];

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 text-blue-900 px-3 py-1 text-xs font-bold mb-2">
            <CloudSun className="h-3.5 w-3.5 text-blue-700" />
            <span>Open-Meteo Meteorological Sensing</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-serif">
            Weather & Field Intelligence
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Real-time agro-meteorological observations and 7-day spray, irrigation, and pathogen forecasts.
          </p>
        </div>

        {/* Search & Location Bar */}
        <form onSubmit={handleSearch} className="flex items-center gap-2 max-w-md w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <input
              type="text"
              value={searchLocation}
              onChange={(e) => setSearchLocation(e.target.value)}
              placeholder="Search district, mandal, or village..."
              className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2 pl-9 text-xs focus:border-forest-600 focus:outline-none"
            />
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-forest-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-forest-900 transition"
          >
            Search
          </button>
          <button
            type="button"
            onClick={handleUseDeviceLocation}
            title="Use Device GPS"
            className="rounded-xl border border-cream-300 bg-white p-2 text-slate-600 hover:bg-cream-100 transition"
          >
            <Compass className="h-4 w-4 text-forest-700" />
          </button>
        </form>
      </div>

      {weather && (
        <div className="space-y-8">
          {/* Main Weather Card */}
          <div className="rounded-2xl bg-white p-6 sm:p-8 border border-cream-300 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <MapPin className="h-4 w-4 text-forest-700" />
                  <span>{weather.location_name}</span>
                  <span>({weather.latitude.toFixed(2)}°N, {weather.longitude.toFixed(2)}°E)</span>
                </div>
                <div className="flex items-baseline gap-4">
                  <span className="text-5xl sm:text-6xl font-black text-slate-900 font-serif">
                    {weather.current.temperature_c}°C
                  </span>
                  <div className="space-y-0.5">
                    <span className="text-base sm:text-lg font-bold text-slate-800 block">
                      {weather.current.weather_description}
                    </span>
                    <span className="text-xs text-slate-400 block">
                      Observed: {weather.timestamp}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3 Metric Badges */}
              <div className="grid grid-cols-3 gap-4 border-t md:border-t-0 md:border-l border-cream-200 pt-4 md:pt-0 md:pl-6 text-center">
                <div className="p-3 rounded-xl bg-cream-50 border border-cream-200">
                  <Droplets className="mx-auto h-5 w-5 text-blue-500" />
                  <span className="text-xs text-slate-500 mt-1 block">Relative Humidity</span>
                  <span className="text-base font-bold text-slate-900">{weather.current.humidity_percent}%</span>
                </div>
                <div className="p-3 rounded-xl bg-cream-50 border border-cream-200">
                  <Wind className="mx-auto h-5 w-5 text-slate-400" />
                  <span className="text-xs text-slate-500 mt-1 block">Wind Velocity</span>
                  <span className="text-base font-bold text-slate-900">{weather.current.wind_speed_kmh} km/h</span>
                </div>
                <div className="p-3 rounded-xl bg-cream-50 border border-cream-200">
                  <CloudRain className="mx-auto h-5 w-5 text-blue-600" />
                  <span className="text-xs text-slate-500 mt-1 block">Precipitation</span>
                  <span className="text-base font-bold text-slate-900">{weather.current.rainfall_mm} mm</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-cream-200 flex justify-between items-center text-xs text-slate-400">
              <span>Data Provider: {weather.source}</span>
              <span>WMO Standard Meteorological Station Calibration</span>
            </div>
          </div>

          {/* Agricultural Operational Advisories */}
          <div className="space-y-3">
            <h3 className="font-bold text-base text-slate-900">
              Field Operational Advisories (Derived from Weather Telemetry)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {weather.advisories.map((adv, idx) => (
                <div
                  key={idx}
                  className={`p-5 rounded-2xl border ${
                    adv.severity === 'Alert'
                      ? 'bg-amber-50/70 border-amber-200'
                      : adv.severity === 'Warning'
                      ? 'bg-yellow-50/70 border-yellow-200'
                      : 'bg-cream-50 border-cream-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs uppercase tracking-wide text-forest-900">
                      {adv.advisory_type} Window
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      adv.severity === 'Alert' ? 'bg-amber-200 text-amber-900' : 'bg-slate-200 text-slate-800'
                    }`}>
                      {adv.severity}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 mt-2 leading-snug">{adv.message}</p>
                  <div className="mt-3 pt-3 border-t border-cream-200">
                    <span className="text-[11px] font-bold text-forest-800 block">Recommended Action:</span>
                    <p className="text-xs text-slate-700 mt-0.5 leading-relaxed">{adv.action_suggested}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 7-Day Forecast & Chart */}
          <div className="rounded-2xl bg-white p-6 sm:p-8 border border-cream-300 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-forest-700" />
                <span>7-Day Agricultural Meteorological Forecast</span>
              </h3>
            </div>

            {/* Temperature Trend Chart */}
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={forecastChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                  <Area
                    type="monotone"
                    dataKey="maxTemp"
                    name="Max Temp (°C)"
                    stroke="#16a34a"
                    fill="#dcfce7"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="minTemp"
                    name="Min Temp (°C)"
                    stroke="#0284c7"
                    fill="#e0f2fe"
                    strokeWidth={1.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* 7-Day Forecast Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {weather.forecast.map((f, i) => (
                <div key={i} className="p-3 rounded-xl bg-cream-50 border border-cream-200 text-center space-y-1">
                  <span className="text-xs font-bold text-slate-700 block">{f.date.substring(5)}</span>
                  <span className="text-[11px] text-slate-500 block truncate">{f.weather_description}</span>
                  <div className="py-1">
                    <span className="text-sm font-bold text-slate-900">{f.max_temp_c}°</span>
                    <span className="text-xs text-slate-400 ml-1">{f.min_temp_c}°</span>
                  </div>
                  <span className="text-[11px] text-blue-600 font-semibold block">
                    {f.precipitation_sum_mm > 0 ? `${f.precipitation_sum_mm}mm rain` : 'No rain'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
