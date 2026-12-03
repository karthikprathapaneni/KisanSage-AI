import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Stethoscope,
  ShieldAlert,
  CloudSun,
  Mic,
  CalendarCheck,
  AlertTriangle,
  ArrowRight,
  PlusCircle,
  Thermometer,
  Droplets,
  Wind,
  CheckCircle2,
  Clock,
  Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { TaskItem, Observation, CropRiskData } from '../types';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { t, activeFarm, activeCrop, weather, refreshFarmsAndCrops } = useApp();
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [recentObservations, setRecentObservations] = useState<Observation[]>([]);
  const [riskData, setRiskData] = useState<CropRiskData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [seedingDemo, setSeedingDemo] = useState<boolean>(false);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [taskList, obsList, risk] = await Promise.all([
        api.getTasks(),
        api.getObservations(),
        api.assessRisk({
          crop_name: activeCrop?.crop_name || 'Rice / Paddy',
          growth_stage: activeCrop?.growth_stage || 'Vegetative',
          latitude: activeFarm?.latitude,
          longitude: activeFarm?.longitude,
          soil_moisture: activeCrop?.soil_moisture_level || 'Optimal'
        }).catch(() => null)
      ]);
      const sortedTasks = [...taskList].sort((a, b) => Number(a.is_completed) - Number(b.is_completed));
      setTasks(sortedTasks.slice(0, 4));
      setRecentObservations(obsList.slice(0, 4));
      if (risk) setRiskData(risk);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [activeCrop?.id, activeFarm?.id]);

  const handleLoadDemoDataset = async () => {
    setSeedingDemo(true);
    try {
      await api.seedDemoData(true);
      await refreshFarmsAndCrops();
      await loadDashboardData();
    } catch (e) {
      console.error(e);
    } finally {
      setSeedingDemo(false);
    }
  };

  const handleToggleTask = async (taskId: number, currentStatus: boolean) => {
    try {
      await api.updateTask(taskId, { is_completed: !currentStatus });
      setTasks(tasks.map(t => t.id === taskId ? { ...t, is_completed: !currentStatus } : t));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-forest-900 via-forest-800 to-forest-950 p-6 sm:p-8 text-white shadow-xl">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-forest-700/50 border border-forest-600/50 px-3 py-1 text-xs font-semibold text-forest-200 mb-4 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-forest-300" />
            <span>KisanSage AI Precision Framework</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-serif">
            {t('good_morning')}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-forest-100/90 leading-relaxed">
            {t('welcome_sub')}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => navigate('/crop-doctor')}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-forest-900 hover:bg-forest-50 transition shadow-md"
            >
              <Stethoscope className="h-4 w-4 text-forest-700" />
              <span>{t('quick_diagnose')}</span>
            </button>
            <button
              onClick={() => navigate('/assistant')}
              className="inline-flex items-center gap-2 rounded-xl bg-forest-700/70 border border-forest-500/50 px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-700 transition backdrop-blur"
            >
              <Mic className="h-4 w-4 text-forest-300" />
              <span>{t('ask_ai')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Farm & Crop */}
        <div className="rounded-2xl bg-white p-5 border border-cream-300 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>{t('my_farms')}</span>
            <span className="h-2 w-2 rounded-full bg-forest-500" />
          </div>
          <div className="mt-3">
            <h3 className="text-lg font-bold text-slate-900 truncate">{activeFarm?.farm_name || 'Amaravati Farm'}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{activeFarm?.total_area_acres || 6.5} Acres • {activeFarm?.soil_type || 'Black Soil'}</p>
          </div>
          <div className="mt-4 pt-3 border-t border-cream-200 flex justify-between items-center text-xs">
            <span className="text-slate-500">Active Crop:</span>
            <span className="font-bold text-forest-800">{activeCrop?.crop_name || 'Rice / Paddy'}</span>
          </div>
        </div>

        {/* Health Status */}
        <div className="rounded-2xl bg-white p-5 border border-cream-300 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>{t('crop_health')}</span>
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-100 text-amber-800">
              Scouting Needed
            </span>
          </div>
          <div className="mt-3">
            <h3 className="text-lg font-bold text-slate-900">{activeCrop?.health_status || 'At Risk'}</h3>
            <p className="text-xs text-slate-500 mt-0.5">Stage: {activeCrop?.growth_stage || 'Vegetative (Tillering)'}</p>
          </div>
          <div className="mt-4 pt-3 border-t border-cream-200 flex justify-between items-center text-xs">
            <span className="text-slate-500">Last Diagnosis:</span>
            <span className="font-medium text-slate-700">{recentObservations[0]?.disease_name || 'Rice Blast'}</span>
          </div>
        </div>

        {/* Risk Intelligence */}
        <div className="rounded-2xl bg-white p-5 border border-cream-300 shadow-sm cursor-pointer hover:border-amber-400 transition" onClick={() => navigate('/risk-intelligence')}>
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>{t('today_risk')}</span>
            <ShieldAlert className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <h3 className="text-2xl font-black text-amber-700">
              {riskData ? `${riskData.overall_risk_score}/100` : '62/100'}
            </h3>
            <span className="text-xs font-bold text-amber-600 uppercase">
              {riskData ? `${riskData.overall_risk_level} RISK` : 'HIGH RISK'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 line-clamp-2">
            {riskData?.disease_risk?.observation || 'High humidity (72%) favors fungal germination.'}
          </p>
        </div>

        {/* Live Weather */}
        <div className="rounded-2xl bg-white p-5 border border-cream-300 shadow-sm cursor-pointer hover:border-forest-400 transition" onClick={() => navigate('/weather')}>
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>{t('field_weather')}</span>
            <CloudSun className="h-4 w-4 text-forest-700" />
          </div>
          <div className="mt-3 flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-black text-slate-900">{weather?.current.temperature_c ?? 29.4}°C</h3>
              <p className="text-xs text-slate-500">{weather?.current.weather_description || 'Mainly Clear'}</p>
            </div>
            <div className="text-right text-xs space-y-1 text-slate-500">
              <div className="flex items-center gap-1 justify-end">
                <Droplets className="h-3 w-3 text-blue-500" />
                <span>{weather?.current.humidity_percent ?? 72}%</span>
              </div>
              <div className="flex items-center gap-1 justify-end">
                <Wind className="h-3 w-3 text-slate-400" />
                <span>{weather?.current.wind_speed_kmh ?? 11} km/h</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Agricultural Alerts */}
      <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-amber-100 p-2 text-amber-700 shrink-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-sm text-amber-900">
              Fungal Disease Advisory & Foliar Spray Warning
            </h4>
            <p className="text-xs sm:text-sm text-amber-800/90 mt-1 leading-relaxed">
              Warm day temperatures combined with high night humidity creates favorable microclimate for blast spore dispersal.
              Avoid excessive nitrogen top-dressing. Delay foliar spraying if winds exceed 15 km/h.
            </p>
          </div>
          <button
            onClick={() => navigate('/advisory')}
            className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-amber-900 hover:underline shrink-0"
          >
            <span>Full Advisory</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Grid: Pending Tasks & Recent Observations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pending Agricultural Tasks */}
        <div className="rounded-2xl bg-white p-6 border border-cream-300 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-forest-700" />
              <h3 className="font-bold text-base text-slate-900">{t('pending_actions')}</h3>
            </div>
            <button
              onClick={() => navigate('/my-farm')}
              className="text-xs font-bold text-forest-800 hover:text-forest-900"
            >
              View All
            </button>
          </div>

          <div className="space-y-3">
            {loading ? (
              <p className="text-xs text-slate-400 py-4 text-center">Loading agronomic tasks...</p>
            ) : tasks.length === 0 ? (
              <div className="text-center py-6 space-y-3">
                <p className="text-xs text-slate-400">No pending agronomic tasks.</p>
                <button
                  onClick={handleLoadDemoDataset}
                  disabled={seedingDemo}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-forest-900 disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{seedingDemo ? 'Loading Demo Dataset...' : 'Load Demo Dataset'}</span>
                </button>
              </div>
            ) : (
              tasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => handleToggleTask(task.id, task.is_completed)}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border transition cursor-pointer ${
                    task.is_completed
                      ? 'bg-slate-50 border-slate-200 opacity-60'
                      : 'bg-white border-cream-300 hover:border-forest-400'
                  }`}
                >
                  <button className="mt-0.5 text-forest-700">
                    <CheckCircle2 className={`h-5 w-5 ${task.is_completed ? 'text-forest-600 fill-forest-100' : 'text-slate-300'}`} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold text-slate-900 truncate ${task.is_completed ? 'line-through text-slate-400' : ''}`}>
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{task.description}</p>
                    <div className="flex items-center gap-2 mt-2 text-[11px] text-slate-400">
                      <Clock className="h-3 w-3" />
                      <span>Due: {task.due_date}</span>
                      <span>•</span>
                      <span className={`font-bold ${task.priority === 'Urgent' ? 'text-red-600' : task.priority === 'High' ? 'text-amber-600' : 'text-slate-500'}`}>
                        {task.priority} Priority
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent AI Diagnoses */}
        <div className="rounded-2xl bg-white p-6 border border-cream-300 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-forest-700" />
              <h3 className="font-bold text-base text-slate-900">Recent AI Crop Diagnoses</h3>
            </div>
            <button
              onClick={() => navigate('/monitoring')}
              className="text-xs font-bold text-forest-800 hover:text-forest-900"
            >
              Crop Timeline
            </button>
          </div>

          <div className="space-y-3">
            {recentObservations.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-xs text-slate-500">No crop diagnosis records yet.</p>
                <button
                  onClick={() => navigate('/crop-doctor')}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-forest-900"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span>Diagnose First Leaf</span>
                </button>
              </div>
            ) : (
              recentObservations.map((obs) => (
                <div
                  key={obs.id}
                  onClick={() => navigate('/crop-doctor')}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-cream-300 hover:border-forest-300 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-forest-100 flex items-center justify-center text-forest-800 font-bold text-xs shrink-0">
                      {obs.crop_identified.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{obs.disease_name}</h4>
                      <p className="text-xs text-slate-500">{obs.crop_identified} • {obs.severity_level} Severity</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-forest-800">{intToPercent(obs.confidence_score)}</span>
                    <p className="text-[11px] text-slate-400">{obs.created_at.substring(0, 10)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

function intToPercent(num: number): string {
  if (!num) return '85%';
  return `${Math.round(num * 100)}% Conf.`;
}
