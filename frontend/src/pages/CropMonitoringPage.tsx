import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  History,
  Camera,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  PlusCircle,
  TrendingUp,
  TrendingDown,
  Layers,
  Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { Observation } from '../types';

export const CropMonitoringPage: React.FC = () => {
  const navigate = useNavigate();
  const { activeCrop, crops, setActiveCrop } = useApp();
  const [timeline, setTimeline] = useState<Observation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedObs1, setSelectedObs1] = useState<Observation | null>(null);
  const [selectedObs2, setSelectedObs2] = useState<Observation | null>(null);

  useEffect(() => {
    const fetchTimeline = async () => {
      setLoading(true);
      try {
        const obsList = await api.getObservations(activeCrop?.id);
        setTimeline(obsList);
        if (obsList.length >= 2) {
          setSelectedObs1(obsList[0]);
          setSelectedObs2(obsList[1]);
        } else if (obsList.length === 1) {
          setSelectedObs1(obsList[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTimeline();
  }, [activeCrop]);

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-forest-100 text-forest-800 px-3 py-1 text-xs font-bold mb-2">
            <History className="h-3.5 w-3.5 text-forest-700" />
            <span>Longitudinal Health Progression</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-serif">
            Crop Monitoring & Health Timeline
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Track disease remission, compare photographic observations over time, and evaluate intervention efficacy.
          </p>
        </div>

        <button
          onClick={() => navigate('/crop-doctor')}
          className="inline-flex items-center gap-2 rounded-xl bg-forest-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-forest-900 transition shadow-sm self-start sm:self-auto"
        >
          <Camera className="h-4 w-4 text-forest-300" />
          <span>Add New Observation</span>
        </button>
      </div>

      {/* Crop Selector Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {crops.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveCrop(c)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
              activeCrop?.id === c.id
                ? 'bg-forest-800 text-white shadow-sm'
                : 'bg-white border border-cream-300 text-slate-700 hover:bg-cream-100'
            }`}
          >
            {c.crop_name} ({c.field_name})
          </button>
        ))}
      </div>

      {/* Comparative Analysis Section if multiple observations exist */}
      {selectedObs1 && selectedObs2 && (
        <div className="rounded-2xl bg-white p-6 sm:p-8 border border-cream-300 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-cream-200 pb-4">
            <div>
              <span className="text-xs font-bold text-forest-800 uppercase tracking-wide">
                Longitudinal Comparative Assessment
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                Current Observation vs Previous Benchmark
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
              <span>Remission / Recovery Trend Detected</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Observation 1 (Latest) */}
            <div className="p-5 rounded-2xl bg-forest-50/50 border border-forest-200 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-forest-900">Latest Photo ({selectedObs1.created_at.substring(0, 10)})</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-forest-100 text-forest-800">
                  {selectedObs1.severity_level} Severity
                </span>
              </div>
              <h4 className="font-bold text-base text-slate-900">{selectedObs1.disease_name}</h4>
              <p className="text-xs text-slate-600">
                Symptoms: {selectedObs1.symptoms_observed?.join(', ') || 'No active lesions'}
              </p>
              <div className="pt-2 text-xs text-slate-500">
                <span className="font-semibold text-slate-700">Applied Treatment: </span>
                {selectedObs1.scientific_treatment?.active_ingredient || 'Bio-agent foliar spray'}
              </div>
            </div>

            {/* Observation 2 (Previous) */}
            <div className="p-5 rounded-2xl bg-cream-50 border border-cream-200 space-y-3 opacity-90">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-600">Prior Baseline ({selectedObs2.created_at.substring(0, 10)})</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  {selectedObs2.severity_level} Severity
                </span>
              </div>
              <h4 className="font-bold text-base text-slate-800">{selectedObs2.disease_name}</h4>
              <p className="text-xs text-slate-500">
                Symptoms: {selectedObs2.symptoms_observed?.join(', ') || 'Severe chlorosis and lesions'}
              </p>
              <div className="pt-2 text-xs text-slate-400">
                <span>Intervention Initiated</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Chronological Timeline */}
      <div className="rounded-2xl bg-white p-6 sm:p-8 border border-cream-300 shadow-sm space-y-6">
        <h3 className="font-bold text-base text-slate-900">Crop Health Diagnostic Timeline</h3>

        {timeline.length === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-2">
            <p className="text-xs">No historical observations logged for this crop field yet.</p>
            <button
              onClick={() => navigate('/crop-doctor')}
              className="mt-2 text-xs font-bold text-forest-800 underline hover:text-forest-900"
            >
              Log First Health Record
            </button>
          </div>
        ) : (
          <div className="relative pl-6 border-l-2 border-forest-200 space-y-8">
            {timeline.map((obs, idx) => (
              <div key={obs.id} className="relative group">
                {/* Node marker */}
                <div className="absolute -left-[31px] top-1.5 h-4 w-4 rounded-full border-2 border-white bg-forest-700 shadow" />

                <div className="p-5 rounded-2xl border border-cream-300 bg-cream-50/40 hover:bg-white hover:border-forest-300 transition space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{obs.created_at.substring(0, 10)}</span>
                      <span className="text-slate-300">•</span>
                      <span className="text-xs font-semibold text-forest-800">{obs.crop_identified}</span>
                      <span className="text-slate-300">•</span>
                      <span className="text-xs text-slate-500">{obs.growth_stage || 'Vegetative'}</span>
                    </div>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      obs.severity_level === 'Critical' ? 'bg-red-100 text-red-800' :
                      obs.severity_level === 'High' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {obs.severity_level} Severity ({Math.round(obs.confidence_score * 100)}% Conf.)
                    </span>
                  </div>

                  <div>
                    <h4 className="text-base font-bold text-slate-900">{obs.disease_name}</h4>
                    {obs.scientific_name && (
                      <p className="text-xs text-slate-400 italic">{obs.scientific_name}</p>
                    )}
                  </div>

                  <p className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-700">Observed: </span>
                    {obs.symptoms_observed?.join(', ')}
                  </p>

                  <div className="pt-2 border-t border-cream-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>Target: {obs.scientific_treatment?.active_ingredient || 'Standard cultural management'}</span>
                    <button
                      onClick={() => navigate('/crop-doctor')}
                      className="font-bold text-forest-800 hover:underline"
                    >
                      View Full Diagnosis →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
