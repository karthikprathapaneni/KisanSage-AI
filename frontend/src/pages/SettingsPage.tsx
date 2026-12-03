import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  Globe,
  MapPin,
  Sparkles,
  Shield,
  Key,
  Database,
  CheckCircle2,
  Smartphone
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getApiBase, setApiBase, api } from '../services/api';

export const SettingsPage: React.FC = () => {
  const { language, setLanguage, isDemoMode, setIsDemoMode, refreshFarmsAndCrops } = useApp();
  const [saved, setSaved] = useState<boolean>(false);
  const [serverUrl, setServerUrl] = useState<string>('');
  const [seeding, setSeeding] = useState<boolean>(false);
  const [seedSummary, setSeedSummary] = useState<string | null>(null);

  useEffect(() => {
    setServerUrl(getApiBase());
  }, []);

  const handleSave = () => {
    if (serverUrl) {
      setApiBase(serverUrl);
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleSeedDemo = async (reset: boolean) => {
    setSeeding(true);
    setSeedSummary(null);
    try {
      const res = await api.seedDemoData(reset);
      setIsDemoMode(true);
      await refreshFarmsAndCrops();
      setSeedSummary(
        `Loaded demo evaluation dataset: ${res.farms} Farms, ${res.crops} Crops, ${res.observations} AI Diagnoses, ${res.tasks} Agronomic Tasks, ${res.expenses} Expense Entries, and ${res.reports} Official PDF Reports.`
      );
    } catch (e: any) {
      setSeedSummary(e.message || 'Failed to populate demo dataset.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-forest-100 text-forest-800 px-3 py-1 text-xs font-bold mb-2">
          <SettingsIcon className="h-3.5 w-3.5 text-forest-700" />
          <span>Application Configuration</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-serif">
          Settings & System Preferences
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Configure interface language, runtime telemetry modes, and AI decision-support thresholds.
        </p>
      </div>

      {saved && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>Preferences saved successfully.</span>
        </div>
      )}

      <div className="rounded-2xl bg-white p-6 sm:p-8 border border-cream-300 shadow-sm space-y-6">
        {/* Language Selection */}
        <div className="space-y-3 border-b border-cream-200 pb-6">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-forest-700" />
            <h3 className="font-bold text-sm text-slate-900">Preferred Language (భాష ఎంపిక)</h3>
          </div>
          <p className="text-xs text-slate-500">
            Select your preferred display and voice interaction language for the agricultural assistant.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setLanguage('en')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition border ${
                language === 'en'
                  ? 'bg-forest-800 text-white border-forest-900 shadow-sm'
                  : 'bg-white border-cream-300 text-slate-700 hover:bg-cream-100'
              }`}
            >
              English (Indian Standard)
            </button>
            <button
              onClick={() => setLanguage('te')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition border ${
                language === 'te'
                  ? 'bg-forest-800 text-white border-forest-900 shadow-sm'
                  : 'bg-white border-cream-300 text-slate-700 hover:bg-cream-100'
              }`}
            >
              తెలుగు (Telugu)
            </button>
          </div>
        </div>

        {/* Runtime Mode Selection */}
        <div className="space-y-3 border-b border-cream-200 pb-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-600" />
            <h3 className="font-bold text-sm text-slate-900">Telemetry & Diagnostic Mode</h3>
          </div>
          <p className="text-xs text-slate-500">
            Live Mode runs real Open-Meteo queries and live Gemini vision. Demo Mode runs verified agricultural benchmark test simulations.
          </p>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-800">
              <input
                type="radio"
                name="mode"
                checked={!isDemoMode}
                onChange={() => setIsDemoMode(false)}
                className="h-4 w-4 text-forest-700 focus:ring-forest-600"
              />
              <span>Live Telemetry Mode</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-800">
              <input
                type="radio"
                name="mode"
                checked={isDemoMode}
                onChange={() => setIsDemoMode(true)}
                className="h-4 w-4 text-forest-700 focus:ring-forest-600"
              />
              <span>Demo / Academic Evaluation Mode</span>
            </label>
          </div>
        </div>

        {/* Demo Dataset Management for External Evaluation */}
        <div className="space-y-3 border-b border-cream-200 pb-6">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-forest-700" />
            <h3 className="font-bold text-sm text-slate-900">Academic & External Evaluation Demo Datasets</h3>
          </div>
          <p className="text-xs text-slate-500">
            Pre-populate realistic multi-farm datasets (Rice Blast progression, Tomato Early Blight, Chilli Anthracnose, Cotton Leaf Curl, tasks, input expenses, and downloadable PDF certificates) for instant live walkthroughs.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={seeding}
              onClick={() => handleSeedDemo(true)}
              className="rounded-xl bg-forest-800 px-4 py-2 text-xs font-bold text-white hover:bg-forest-900 disabled:opacity-50 transition shadow-sm"
            >
              {seeding ? 'Populating Demo Datasets...' : 'Load / Reset Full Demo Datasets'}
            </button>
          </div>
          {seedSummary && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900">
              {seedSummary}
            </div>
          )}
        </div>

        {/* Mobile & Backend Connection */}
        <div className="space-y-3 border-b border-cream-200 pb-6">
          <div className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-forest-700" />
            <h3 className="font-bold text-sm text-slate-900">Mobile & Server Connectivity</h3>
          </div>
          <p className="text-xs text-slate-500">
            When running as an Android App on an emulator, use <code>http://10.0.2.2:8000/api</code>. When running on a physical phone via Wi-Fi, enter your laptop's Wi-Fi IP address (e.g. <code>http://192.168.1.5:8000/api</code>).
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={serverUrl}
              onChange={(e) => setServerUrl(e.target.value)}
              placeholder="e.g. http://10.0.2.2:8000/api or /api"
              className="flex-1 rounded-xl border border-cream-300 px-3.5 py-2 text-xs font-mono text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-forest-600"
            />
            <button
              type="button"
              onClick={() => setServerUrl('http://10.0.2.2:8000/api')}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-cream-100 hover:bg-cream-200 text-slate-700 border border-cream-300 transition"
            >
              Set to Emulator
            </button>
            <button
              type="button"
              onClick={() => setServerUrl('/api')}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-cream-100 hover:bg-cream-200 text-slate-700 border border-cream-300 transition"
            >
              Reset to Web
            </button>
          </div>
        </div>

        {/* Responsible AI Disclaimer & Notice */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-slate-600" />
            <h3 className="font-bold text-sm text-slate-900">Responsible AI Protocol & Safety Disclaimers</h3>
          </div>
          <div className="p-4 rounded-xl bg-cream-50/70 border border-cream-200 text-xs text-slate-600 space-y-2">
            <p>
              1. <b>Decision Support Only:</b> KisanSage AI provides automated decision-support information based on
              multimodal visual analysis and official university literature. It does not replace physical inspection by an accredited agricultural officer.
            </p>
            <p>
              2. <b>Statutory Label Instructions:</b> Never mix chemicals without verifying the statutory container label approved by CIBRC. Follow all pre-harvest intervals (PHI).
            </p>
            <p>
              3. <b>Zero Fabrication Guarantee:</b> Confidence scores reflect genuine model uncertainty, and recommendations are strictly grounded in ICAR/ANGRAU/TNAU publications.
            </p>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={handleSave}
            className="rounded-xl bg-forest-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-forest-900 shadow-sm transition"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
};
