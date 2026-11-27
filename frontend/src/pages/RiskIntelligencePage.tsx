import React, { useEffect, useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Bug,
  CloudRain,
  Droplets,
  Sprout,
  Activity,
  ArrowRight,
  Info
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { CropRiskData } from '../types';

export const RiskIntelligencePage: React.FC = () => {
  const { activeCrop, weather } = useApp();
  const [riskData, setRiskData] = useState<CropRiskData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchRisk = async () => {
      setLoading(true);
      try {
        const res = await api.assessRisk({
          crop_name: activeCrop?.crop_name || 'Rice / Paddy',
          growth_stage: activeCrop?.growth_stage || 'Vegetative',
          soil_moisture: activeCrop?.soil_moisture_level || 'Optimal'
        });
        setRiskData(res);
      } catch (e) {
        console.error('Risk fetch error:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchRisk();
  }, [activeCrop]);

  const chartData = riskData
    ? [
        { name: 'Disease', score: riskData.disease_risk.score, level: riskData.disease_risk.level },
        { name: 'Pest Vector', score: riskData.pest_risk.score, level: riskData.pest_risk.level },
        { name: 'Weather', score: riskData.weather_risk.score, level: riskData.weather_risk.level },
        { name: 'Water Stress', score: riskData.water_stress_risk.score, level: riskData.water_stress_risk.level },
        { name: 'Nutrient Stress', score: riskData.nutrient_stress_risk.score, level: riskData.nutrient_stress_risk.level }
      ]
    : [];

  const getBarColor = (score: number) => {
    if (score >= 75) return '#ef4444'; // Red
    if (score >= 50) return '#f59e0b'; // Amber
    if (score >= 30) return '#eab308'; // Yellow
    return '#10b981'; // Green
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 text-amber-900 px-3 py-1 text-xs font-bold mb-2">
          <Activity className="h-3.5 w-3.5 text-amber-700" />
          <span>Real-Time Agronomic Vulnerability Analysis</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-serif">
          Crop Risk Intelligence
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Multi-factor synthesized risk evaluation analyzing pathogen sporulation microclimates, thermal and water stress,
          pest pressure, and forecast precipitation.
        </p>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-500 font-medium">Computing Risk Vectors...</div>
      ) : riskData ? (
        <div className="space-y-8">
          {/* Top Score Banner */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Overall Composite Score */}
            <div className="rounded-2xl bg-white p-6 border border-cream-300 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Overall Field Risk</span>
                <div className="mt-4 flex items-baseline gap-3">
                  <span className="text-5xl font-black text-slate-900">{riskData.overall_risk_score}</span>
                  <span className="text-sm font-bold text-slate-400">/ 100</span>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ml-auto ${
                    riskData.overall_risk_level === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                    riskData.overall_risk_level === 'HIGH' ? 'bg-amber-100 text-amber-800' :
                    riskData.overall_risk_level === 'MODERATE' ? 'bg-yellow-100 text-yellow-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {riskData.overall_risk_level}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-3 leading-relaxed">{riskData.explanation}</p>
              </div>
              <div className="mt-4 pt-4 border-t border-cream-200 flex justify-between text-[11px] text-slate-400">
                <span>Confidence: {riskData.confidence_level}</span>
                <span>Telemetry: {riskData.data_source}</span>
              </div>
            </div>

            {/* Risk Chart (2 cols) */}
            <div className="lg:col-span-2 rounded-2xl bg-white p-6 border border-cream-300 shadow-sm">
              <h3 className="font-bold text-sm text-slate-900 mb-4">Risk Vectors Comparison (0-100 Scale)</h3>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip
                      formatter={(val: number) => [`${val}/100`, 'Risk Score']}
                      contentStyle={{ borderRadius: 8, fontSize: 12 }}
                    />
                    <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={getBarColor(entry.score)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* 5 Risk Vector Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* 1. Disease Risk */}
            <div className="rounded-2xl bg-white p-5 border border-cream-300 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900">{riskData.disease_risk.name}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  riskData.disease_risk.level === 'HIGH' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {riskData.disease_risk.level}
                </span>
              </div>
              <p className="text-xs text-slate-600">{riskData.disease_risk.observation}</p>
              <div className="pt-2 border-t border-cream-200">
                <span className="text-[11px] font-bold text-forest-800 block">Recommended Action:</span>
                <p className="text-xs text-slate-700 mt-0.5">{riskData.disease_risk.action}</p>
              </div>
            </div>

            {/* 2. Pest Risk */}
            <div className="rounded-2xl bg-white p-5 border border-cream-300 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900">{riskData.pest_risk.name}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  riskData.pest_risk.level === 'HIGH' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {riskData.pest_risk.level}
                </span>
              </div>
              <p className="text-xs text-slate-600">{riskData.pest_risk.observation}</p>
              <div className="pt-2 border-t border-cream-200">
                <span className="text-[11px] font-bold text-forest-800 block">Recommended Action:</span>
                <p className="text-xs text-slate-700 mt-0.5">{riskData.pest_risk.action}</p>
              </div>
            </div>

            {/* 3. Weather Risk */}
            <div className="rounded-2xl bg-white p-5 border border-cream-300 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900">{riskData.weather_risk.name}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  riskData.weather_risk.level === 'CRITICAL' ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-800'
                }`}>
                  {riskData.weather_risk.level}
                </span>
              </div>
              <p className="text-xs text-slate-600">{riskData.weather_risk.observation}</p>
              <div className="pt-2 border-t border-cream-200">
                <span className="text-[11px] font-bold text-forest-800 block">Recommended Action:</span>
                <p className="text-xs text-slate-700 mt-0.5">{riskData.weather_risk.action}</p>
              </div>
            </div>

            {/* 4. Water Stress Risk */}
            <div className="rounded-2xl bg-white p-5 border border-cream-300 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900">{riskData.water_stress_risk.name}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-800">
                  {riskData.water_stress_risk.level}
                </span>
              </div>
              <p className="text-xs text-slate-600">{riskData.water_stress_risk.observation}</p>
              <div className="pt-2 border-t border-cream-200">
                <span className="text-[11px] font-bold text-forest-800 block">Recommended Action:</span>
                <p className="text-xs text-slate-700 mt-0.5">{riskData.water_stress_risk.action}</p>
              </div>
            </div>

            {/* 5. Nutrient Stress */}
            <div className="rounded-2xl bg-white p-5 border border-cream-300 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900">{riskData.nutrient_stress_risk.name}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-800">
                  {riskData.nutrient_stress_risk.level}
                </span>
              </div>
              <p className="text-xs text-slate-600">{riskData.nutrient_stress_risk.observation}</p>
              <div className="pt-2 border-t border-cream-200">
                <span className="text-[11px] font-bold text-forest-800 block">Recommended Action:</span>
                <p className="text-xs text-slate-700 mt-0.5">{riskData.nutrient_stress_risk.action}</p>
              </div>
            </div>
          </div>

          {/* Supporting Agronomic Observations */}
          <div className="rounded-2xl bg-cream-100/60 p-6 border border-cream-300 space-y-3">
            <h4 className="font-bold text-sm text-slate-900">Telemetry Factors Supporting This Assessment</h4>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {riskData.supporting_observations.map((obs, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Info className="h-4 w-4 text-forest-700 shrink-0 mt-0.5" />
                  <span>{obs}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
};
