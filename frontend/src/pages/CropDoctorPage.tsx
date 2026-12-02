import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  Upload,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Calendar,
  MessageSquare,
  ShieldCheck,
  Leaf,
  Bug,
  HelpCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sliders,
  Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api, resolveBackendUrl } from '../services/api';
import { Observation } from '../types';

export const CropDoctorPage: React.FC = () => {
  const navigate = useNavigate();
  const { activeFarm, activeCrop, isDemoMode, t } = useApp();

  // Form State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cropType, setCropType] = useState<string>(activeCrop?.crop_name || 'Rice / Paddy');
  const [growthStage, setGrowthStage] = useState<string>('Vegetative');
  const [plantPart, setPlantPart] = useState<string>('Leaf');
  const [farmerSymptoms, setFarmerSymptoms] = useState<string>('');
  const [symptomsStartedDays, setSymptomsStartedDays] = useState<number>(3);
  const [recentTreatments, setRecentTreatments] = useState<string>('');
  const [irrigationStatus, setIrrigationStatus] = useState<string>('Normal');

  // Camera & Image Validation State
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [qualityFeedback, setQualityFeedback] = useState<any>(null);

  // Analysis / Diagnosis State
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [result, setResult] = useState<Observation | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showExplainability, setShowExplainability] = useState<boolean>(false);
  const [planSaved, setPlanSaved] = useState<boolean>(false);
  const [generatingReport, setGeneratingReport] = useState<boolean>(false);

  const cropOptions = [
    'Rice / Paddy',
    'Tomato',
    'Chilli',
    'Cotton',
    'Brinjal',
    'Banana',
    'Groundnut',
    'Sugarcane',
    'Maize',
    'Coconut',
    'Wheat',
    'Other'
  ];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setErrorMsg(null);
      setPlanSaved(false);

      // Perform quality check
      try {
        const quality = await api.checkImageQuality(file);
        setQualityFeedback(quality);
      } catch (err) {
        console.error('Quality check skipped:', err);
      }
    }
  };

  const startCamera = async () => {
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 } }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Camera access error:', err);
      setIsCameraActive(false);
      setErrorMsg('Camera access was denied or not supported by this browser. Please use the file upload option.');
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(async (blob) => {
          if (blob) {
            const file = new File([blob], `capture_${Date.now()}.jpg`, { type: 'image/jpeg' });
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            stopCamera();

            // Quality check
            const q = await api.checkImageQuality(file);
            setQualityFeedback(q);
          }
        }, 'image/jpeg', 0.9);
      }
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
    }
    setIsCameraActive(false);
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setErrorMsg(null);
    setResult(null);
    setPlanSaved(false);

    try {
      const formData = new FormData();
      if (selectedFile) {
        formData.append('file', selectedFile);
      }
      formData.append('crop_type', cropType);
      formData.append('growth_stage', growthStage);
      formData.append('plant_part', plantPart);
      formData.append('farmer_symptoms', farmerSymptoms);
      formData.append('symptoms_started_days', symptomsStartedDays.toString());
      formData.append('recent_treatments', recentTreatments);
      formData.append('irrigation_status', irrigationStatus);
      if (activeFarm) formData.append('farm_id', activeFarm.id.toString());
      if (activeCrop) formData.append('crop_id', activeCrop.id.toString());
      formData.append('is_demo_mode', isDemoMode.toString());

      const res = await api.analyzeCrop(formData);
      setResult(res);
    } catch (err: any) {
      console.error('Analysis error:', err);
      setErrorMsg(err.message || 'Diagnostic service error. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSaveTreatmentPlan = async () => {
    if (!result) return;
    try {
      const actions = result.immediate_actions || [];
      for (const act of actions.slice(0, 3)) {
        await api.createTask({
          crop_id: activeCrop?.id,
          observation_id: result.id,
          title: act,
          description: `Action from ${result.disease_name} diagnosis on ${result.crop_identified}.`,
          category: 'Spraying',
          priority: result.severity_level === 'High' ? 'High' : 'Medium'
        });
      }
      setPlanSaved(true);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDownloadReport = async () => {
    if (!result) return;
    setGeneratingReport(true);
    try {
      const rep = await api.generateReport(result.id);
      window.open(resolveBackendUrl(rep.download_url), '_blank');
    } catch (e) {
      console.error(e);
    } finally {
      setGeneratingReport(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Title Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-forest-100 text-forest-800 px-3 py-1 text-xs font-bold mb-2">
          <Leaf className="h-3.5 w-3.5 text-forest-700" />
          <span>Multimodal Precision Pathology</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-serif">
          AI Crop Doctor
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Capture or upload crop leaves showing discoloration, lesions, or wilting. Receive calibrated evidence-based
          diagnoses, organic and scientific treatments, and agronomic citations.
        </p>
      </div>

      {/* Main Analysis Workflow Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Image Capture & Field Details (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-white p-6 border border-cream-300 shadow-sm space-y-5">
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <Camera className="h-4 w-4 text-forest-700" />
              <span>1. Leaf Photo Input</span>
            </h3>

            {/* Camera View or Preview */}
            <div className="relative overflow-hidden rounded-2xl border-2 border-dashed border-cream-300 bg-cream-50/50 aspect-video flex items-center justify-center">
              {isCameraActive ? (
                <div className="relative w-full h-full">
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-3">
                    <button
                      onClick={capturePhoto}
                      className="rounded-full bg-forest-800 p-3 text-white shadow-lg hover:bg-forest-900"
                    >
                      <Camera className="h-5 w-5" />
                    </button>
                    <button
                      onClick={stopCamera}
                      className="rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white shadow"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : previewUrl ? (
                <div className="relative w-full h-full group">
                  <img src={previewUrl} alt="Crop Leaf Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                    <label className="cursor-pointer rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow">
                      Change Photo
                      <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                    </label>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center space-y-3">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-100 text-forest-700">
                    <Upload className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-semibold text-slate-700">
                      Drag and drop leaf photo, or browse
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">JPEG, PNG, or WEBP (Max 15MB)</p>
                  </div>
                  <div className="flex justify-center gap-2 pt-1">
                    <label className="cursor-pointer rounded-xl bg-forest-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-forest-900 shadow-sm transition">
                      Upload Leaf Photo
                      <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                    </label>
                    <button
                      onClick={startCamera}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-cream-100 transition shadow-sm"
                    >
                      <Camera className="h-3.5 w-3.5 text-slate-500" />
                      <span>Live Camera</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Quality Feedback Badge */}
            {qualityFeedback && (
              <div
                className={`p-3 rounded-xl text-xs space-y-1 border ${
                  qualityFeedback.is_usable
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  {qualityFeedback.is_usable ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                  )}
                  <span>{qualityFeedback.message}</span>
                </div>
                <div className="text-[11px] text-slate-600 flex gap-3">
                  <span>Sharpness: {qualityFeedback.blur_score}</span>
                  <span>Brightness: {qualityFeedback.brightness_score}</span>
                  <span>Res: {qualityFeedback.resolution}</span>
                </div>
                {qualityFeedback.suggestions && qualityFeedback.suggestions.length > 0 && (
                  <ul className="list-disc list-inside text-[11px] text-slate-700 mt-1">
                    {qualityFeedback.suggestions.map((s: string, idx: number) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Agronomic Context Fields */}
            <div className="space-y-4 pt-2">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">
                2. Agronomic & Field Context
              </h4>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Crop Type</label>
                  <select
                    value={cropType}
                    onChange={(e) => setCropType(e.target.value)}
                    className="w-full rounded-xl border border-cream-300 bg-cream-50/50 p-2 text-xs font-medium focus:border-forest-600 focus:outline-none"
                  >
                    {cropOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Growth Stage</label>
                  <select
                    value={growthStage}
                    onChange={(e) => setGrowthStage(e.target.value)}
                    className="w-full rounded-xl border border-cream-300 bg-cream-50/50 p-2 text-xs font-medium focus:border-forest-600 focus:outline-none"
                  >
                    <option value="Seedling">Seedling / Nursery</option>
                    <option value="Vegetative">Vegetative / Tillering</option>
                    <option value="Flowering">Flowering / Heading</option>
                    <option value="Fruiting">Fruiting / Grain Fill</option>
                    <option value="Maturity">Maturity / Harvest</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Affected Plant Part</label>
                  <select
                    value={plantPart}
                    onChange={(e) => setPlantPart(e.target.value)}
                    className="w-full rounded-xl border border-cream-300 bg-cream-50/50 p-2 text-xs font-medium focus:border-forest-600 focus:outline-none"
                  >
                    <option value="Leaf">Leaf Blade</option>
                    <option value="Stem">Stem / Sheath / Culm</option>
                    <option value="Fruit">Fruit / Pod / Grain</option>
                    <option value="Root">Root / Collar</option>
                    <option value="Whole Plant">Whole Plant</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Symptoms Started</label>
                  <select
                    value={symptomsStartedDays}
                    onChange={(e) => setSymptomsStartedDays(Number(e.target.value))}
                    className="w-full rounded-xl border border-cream-300 bg-cream-50/50 p-2 text-xs font-medium focus:border-forest-600 focus:outline-none"
                  >
                    <option value={1}>1-2 days ago</option>
                    <option value={3}>3-5 days ago</option>
                    <option value={7}>1 week ago</option>
                    <option value={14}>More than 2 weeks</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Observed Symptoms / Farmer Notes</label>
                <textarea
                  rows={2}
                  value={farmerSymptoms}
                  onChange={(e) => setFarmerSymptoms(e.target.value)}
                  placeholder="e.g. Spindle lesions with ash gray center, leaf margins drying up..."
                  className="w-full rounded-xl border border-cream-300 bg-cream-50/50 p-2.5 text-xs focus:border-forest-600 focus:outline-none"
                />
              </div>

              {/* Analyze Button */}
              <button
                onClick={handleAnalyze}
                disabled={analyzing}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-forest-800 py-3 text-sm font-bold text-white hover:bg-forest-900 shadow-md transition disabled:opacity-50"
              >
                {analyzing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin text-forest-300" />
                    <span>Analyzing Multimodal Plant Health...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-forest-300" />
                    <span>Run AI Crop Health Diagnosis</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Structured AI Diagnosis Output (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {errorMsg && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {!result && !analyzing && (
            <div className="rounded-2xl bg-white p-12 border border-cream-300 text-center space-y-3">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-forest-50 text-forest-800">
                <Leaf className="h-8 w-8 text-forest-600" />
              </div>
              <h3 className="font-bold text-lg text-slate-800 font-serif">Diagnostic Report will Appear Here</h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                Upload or capture an affected leaf photo on the left and submit to view probable disease identification,
                alternative diagnoses, and verified multi-tier treatment plans.
              </p>
            </div>
          )}

          {analyzing && (
            <div className="rounded-2xl bg-white p-12 border border-cream-300 text-center space-y-4">
              <RefreshCw className="mx-auto h-10 w-10 text-forest-700 animate-spin" />
              <h3 className="font-bold text-base text-slate-800">Synthesizing Multimodal Evidence...</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Inspecting leaf texture, querying ICAR/ANGRAU knowledge base, and calculating microclimate disease risk.
              </p>
            </div>
          )}

          {result && (
            <div className="space-y-6">
              {/* Primary Diagnosis Card */}
              <div className="rounded-2xl bg-white p-6 border border-cream-300 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-200 pb-4">
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-forest-100 text-forest-800 uppercase tracking-wide">
                      {result.diagnosis_type}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 font-serif">
                      {result.disease_name}
                    </h2>
                    {result.scientific_name && (
                      <p className="text-xs text-slate-500 italic font-serif">{result.scientific_name}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-xs font-semibold text-slate-500">Confidence</span>
                      <p className="text-lg font-black text-forest-800">
                        {Math.round(result.confidence_score * 100)}%
                      </p>
                      <span className="text-[10px] font-bold text-slate-400">({result.confidence_label})</span>
                    </div>
                    <div className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase ${
                      result.severity_level === 'Critical' ? 'bg-red-100 text-red-800' :
                      result.severity_level === 'High' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {result.severity_level} Severity
                    </div>
                  </div>
                </div>

                {/* Symptoms Observed */}
                <div>
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Symptoms Observed
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                    {result.symptoms_observed.map((sym, i) => (
                      <li key={i} className="flex items-start gap-1.5 p-2 rounded-lg bg-cream-50 border border-cream-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-forest-600 mt-1.5 shrink-0" />
                        <span>{sym}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Probable Cause */}
                {result.probable_cause && (
                  <div className="p-3.5 rounded-xl bg-forest-50/60 border border-forest-200 text-xs text-forest-950">
                    <span className="font-bold">Probable Etiology & Trigger: </span>
                    <span>{result.probable_cause}</span>
                  </div>
                )}

                {/* Alternative Possibilities */}
                {result.alternative_possibilities && result.alternative_possibilities.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Differential Diagnoses (Alternative Possibilities)
                    </h4>
                    <div className="space-y-2">
                      {result.alternative_possibilities.map((alt, i) => (
                        <div key={i} className="p-2.5 rounded-xl border border-cream-200 text-xs flex justify-between items-center">
                          <div>
                            <span className="font-bold text-slate-800">{alt.name}</span>
                            <p className="text-[11px] text-slate-500">{alt.distinguishing_factors}</p>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            {alt.probability_level} Prob.
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Treatment Sections (Multi-tier) */}
              <div className="rounded-2xl bg-white p-6 border border-cream-300 shadow-sm space-y-6">
                <h3 className="font-bold text-base text-slate-900 border-b border-cream-200 pb-3">
                  Integrated Pest & Disease Management Plan
                </h3>

                {/* A. Immediate Actions */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                    <span>A. Immediate Remedial Actions (Within 24 Hours)</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-800">
                    {result.immediate_actions.map((act, i) => (
                      <li key={i} className="flex items-start gap-2 p-2 rounded-lg bg-amber-50/50 border border-amber-200/60">
                        <CheckCircle2 className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* B. Organic & Natural Methods */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Leaf className="h-3.5 w-3.5 text-emerald-600" />
                    <span>B. Organic & Biological Solutions</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-800">
                    {result.organic_methods.map((org, i) => (
                      <li key={i} className="flex items-start gap-2 p-2 rounded-lg bg-emerald-50/50 border border-emerald-200/60">
                        <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                        <span>{org}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* C. Scientific / Chemical Intervention */}
                {result.scientific_treatment && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                    <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                      C. Scientific / Recommended Chemical Treatment
                    </h4>
                    <p className="font-bold text-forest-900">
                      Active: {result.scientific_treatment.active_ingredient}
                    </p>
                    <p className="text-slate-600">
                      <span className="font-semibold text-slate-700">Rationale: </span>
                      {result.scientific_treatment.suitability_reason}
                    </p>
                    <p className="text-slate-600">
                      <span className="font-semibold text-slate-700">Safety & Restrictions: </span>
                      {result.scientific_treatment.crop_restrictions}
                    </p>
                    <p className="text-[11px] text-slate-400 italic">
                      {result.scientific_treatment.disclaimer}
                    </p>
                  </div>
                )}

                {/* 4-Stage Recovery Timeline */}
                {result.recovery_plan && (
                  <div className="space-y-3 pt-2">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Recovery Protocol Timeline
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                      <div className="p-2.5 rounded-xl bg-cream-100 border border-cream-200">
                        <span className="font-bold text-slate-900 block">Today</span>
                        <span className="text-[11px] text-slate-600 mt-1 block">Sanitize & halt N</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-cream-100 border border-cream-200">
                        <span className="font-bold text-slate-900 block">Day 3</span>
                        <span className="text-[11px] text-slate-600 mt-1 block">Apply spray / bio</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-cream-100 border border-cream-200">
                        <span className="font-bold text-slate-900 block">Day 7</span>
                        <span className="text-[11px] text-slate-600 mt-1 block">Scout lesion arrest</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-cream-100 border border-cream-200">
                        <span className="font-bold text-slate-900 block">Day 14</span>
                        <span className="text-[11px] text-slate-600 mt-1 block">New leaf review</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Explainability Accordion: "Why this recommendation?" */}
              <div className="rounded-2xl bg-white p-5 border border-cream-300 shadow-sm">
                <button
                  onClick={() => setShowExplainability(!showExplainability)}
                  className="w-full flex items-center justify-between text-left font-bold text-sm text-forest-900"
                >
                  <div className="flex items-center gap-2">
                    <HelpCircle className="h-4 w-4 text-forest-700" />
                    <span>Explainable Decision Support: Why This Recommendation?</span>
                  </div>
                  {showExplainability ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>

                {showExplainability && result.evidence_reasoning && (
                  <div className="mt-4 pt-4 border-t border-cream-200 space-y-3 text-xs text-slate-700">
                    <div className="p-2.5 rounded-lg bg-cream-50">
                      <span className="font-bold text-slate-900 block">1. What was observed?</span>
                      <p className="mt-0.5">{result.evidence_reasoning.what_was_observed}</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-cream-50">
                      <span className="font-bold text-slate-900 block">2. Why this recommendation?</span>
                      <p className="mt-0.5">{result.evidence_reasoning.why_recommended}</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-cream-50">
                      <span className="font-bold text-slate-900 block">3. Expected Outcome:</span>
                      <p className="mt-0.5">{result.evidence_reasoning.expected_outcome}</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-amber-50/70 text-amber-900">
                      <span className="font-bold block">4. Remaining Uncertainty:</span>
                      <p className="mt-0.5">{result.evidence_reasoning.remaining_uncertainty}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Citations Box */}
              {result.citations && result.citations.length > 0 && (
                <div className="rounded-2xl bg-cream-100/70 p-4 border border-cream-300 text-xs text-slate-600 space-y-1">
                  <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wider">
                    Knowledge Grounding & Official University Citations:
                  </span>
                  {result.citations.map((c, i) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <span className="h-1 w-1 rounded-full bg-forest-700" />
                      <span className="font-semibold text-forest-900">{c.source_title}</span>
                      <span className="text-slate-400">({c.organization} - {c.section})</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={handleSaveTreatmentPlan}
                  disabled={planSaved}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition shadow-sm ${
                    planSaved
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-forest-800 text-white hover:bg-forest-900'
                  }`}
                >
                  <Calendar className="h-4 w-4" />
                  <span>{planSaved ? 'Treatment Plan Added to Calendar' : 'Save Treatment Plan'}</span>
                </button>

                <button
                  onClick={handleDownloadReport}
                  disabled={generatingReport}
                  className="inline-flex items-center gap-2 rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-cream-100 transition shadow-sm"
                >
                  <FileText className="h-4 w-4 text-slate-500" />
                  <span>{generatingReport ? 'Generating PDF...' : 'Download Crop Health Report'}</span>
                </button>

                <button
                  onClick={() => navigate('/assistant')}
                  className="inline-flex items-center gap-2 rounded-xl border border-forest-300 bg-forest-50 px-4 py-2.5 text-xs font-bold text-forest-900 hover:bg-forest-100 transition shadow-sm"
                >
                  <MessageSquare className="h-4 w-4 text-forest-700" />
                  <span>Ask Assistant in Telugu</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
