import React from 'react';
import { Menu, Globe, CloudSun, MapPin, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface TopbarProps {
  onToggleSidebar: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onToggleSidebar }) => {
  const { language, setLanguage, activeFarm, activeCrop, weather, isDemoMode, setIsDemoMode, t } = useApp();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-cream-200 bg-white/95 px-4 sm:px-6 backdrop-blur">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="rounded-lg p-2 text-slate-600 hover:bg-cream-100 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Active Farm / Location Pill */}
        <div className="hidden sm:flex items-center gap-2 rounded-full border border-cream-300 bg-cream-50/80 px-3.5 py-1.5 text-xs">
          <MapPin className="h-3.5 w-3.5 text-forest-700" />
          <span className="font-semibold text-slate-800">{activeFarm?.farm_name || 'Amaravati Farm'}</span>
          <span className="text-slate-400">•</span>
          <span className="text-slate-600">{activeCrop?.crop_name || 'Rice / Paddy'}</span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* Live Weather Widget */}
        {weather && (
          <div className="flex items-center gap-2 rounded-xl bg-forest-50/70 border border-forest-200/60 px-3 py-1.5 text-xs text-forest-900">
            <CloudSun className="h-4 w-4 text-forest-600" />
            <span className="font-bold">{weather.current.temperature_c}°C</span>
            <span className="hidden md:inline text-slate-500">| {weather.current.humidity_percent}% RH</span>
          </div>
        )}

        {/* Demo Mode Toggle Button */}
        <button
          onClick={() => setIsDemoMode(!isDemoMode)}
          className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-all ${
            isDemoMode
              ? 'bg-amber-100 text-amber-900 border border-amber-300 shadow-sm'
              : 'bg-cream-100 text-slate-600 hover:bg-cream-200 border border-cream-300'
          }`}
          title="Toggle between Live Telemetry and Demo Mode"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-600" />
          <span className="hidden sm:inline">{isDemoMode ? 'Demo Mode' : 'Live Mode'}</span>
        </button>

        {/* Language Selector Pill */}
        <button
          onClick={() => setLanguage(language === 'en' ? 'te' : 'en')}
          className="flex items-center gap-1.5 rounded-xl border border-forest-300 bg-forest-50 px-3 py-1.5 text-xs font-bold text-forest-900 hover:bg-forest-100 transition-colors shadow-sm"
        >
          <Globe className="h-3.5 w-3.5 text-forest-700" />
          <span>{language === 'en' ? 'తెలుగు' : 'English'}</span>
        </button>
      </div>
    </header>
  );
};
