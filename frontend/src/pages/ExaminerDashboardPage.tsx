import React, { useEffect, useState } from 'react';
import {
  FlaskConical,
  Activity,
  Layers,
  Cpu,
  Database,
  GitBranch,
  Play,
  CheckCircle2,
  Table as TableIcon,
  Sparkles,
  BarChart2
} from 'lucide-react';
import { api } from '../services/api';

export const ExaminerDashboardPage: React.FC = () => {
  const [metrics, setMetrics] = useState<any>(null);
  const [benchmarkResult, setBenchmarkResult] = useState<any>(null);
  const [runningBenchmark, setRunningBenchmark] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      setLoading(true);
      try {
        const data = await api.getEvaluationMetrics();
        setMetrics(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  const handleRunLiveBenchmark = async () => {
    setRunningBenchmark(true);
    try {
      const res = await api.runLiveBenchmark();
      setBenchmarkResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setRunningBenchmark(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-forest-100 text-forest-800 px-3 py-1 text-xs font-bold mb-2">
            <FlaskConical className="h-3.5 w-3.5 text-forest-700" />
            <span>Academic Capstone & External Evaluation Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-serif">
            Research & Examiner Analytics Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            System architectural diagrams, live latency profiling, per-class pathology classification metrics,
            and 3-tier comparative evaluation (Rule-Based vs Vision Alone vs KisanSage Multimodal Framework).
          </p>
        </div>

        <button
          onClick={handleRunLiveBenchmark}
          disabled={runningBenchmark}
          className="inline-flex items-center gap-2 rounded-xl bg-forest-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-forest-900 transition shadow-sm self-start sm:self-auto disabled:opacity-50"
        >
          <Play className="h-3.5 w-3.5 text-forest-300" />
          <span>{runningBenchmark ? 'Running Latency Profiler...' : 'Run Live Pipeline Benchmark'}</span>
        </button>
      </div>

      {/* Live Benchmark Run Result Pill if Run */}
      {benchmarkResult && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span className="font-bold">Live System Latency:</span>
            <span>RAG Vector Search: {benchmarkResult.rag_retrieval_latency_ms} ms</span>
            <span>•</span>
            <span>Total Dispatch: {benchmarkResult.end_to_end_latency_ms} ms</span>
          </div>
          <span className="text-[11px] text-emerald-700 font-mono">{benchmarkResult.timestamp}</span>
        </div>
      )}

      {/* Top Benchmark Summary Cards */}
      {metrics && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white p-5 border border-cream-300 shadow-sm text-center">
            <span className="text-xs font-bold text-slate-400 uppercase">Model Accuracy</span>
            <h3 className="text-3xl font-black text-forest-900 mt-1">
              {(metrics.accuracy * 100).toFixed(1)}%
            </h3>
            <span className="text-[11px] text-slate-500 mt-0.5 block">150 Curated Test Samples</span>
          </div>

          <div className="rounded-2xl bg-white p-5 border border-cream-300 shadow-sm text-center">
            <span className="text-xs font-bold text-slate-400 uppercase">Macro Precision</span>
            <h3 className="text-3xl font-black text-slate-900 mt-1">
              {(metrics.precision * 100).toFixed(1)}%
            </h3>
            <span className="text-[11px] text-slate-500 mt-0.5 block">Minimal False Positives</span>
          </div>

          <div className="rounded-2xl bg-white p-5 border border-cream-300 shadow-sm text-center">
            <span className="text-xs font-bold text-slate-400 uppercase">Macro Recall</span>
            <h3 className="text-3xl font-black text-slate-900 mt-1">
              {(metrics.recall * 100).toFixed(1)}%
            </h3>
            <span className="text-[11px] text-slate-500 mt-0.5 block">High Sensitivity</span>
          </div>

          <div className="rounded-2xl bg-white p-5 border border-cream-300 shadow-sm text-center">
            <span className="text-xs font-bold text-slate-400 uppercase">Macro F1-Score</span>
            <h3 className="text-3xl font-black text-forest-800 mt-1">
              {(metrics.f1_score * 100).toFixed(1)}%
            </h3>
            <span className="text-[11px] text-slate-500 mt-0.5 block">Avg Inference: {metrics.average_inference_time_ms} ms</span>
          </div>
        </div>
      )}

      {/* 3-Tier Comparison: Rule Baseline vs AI Alone vs KisanSage Multimodal */}
      <div className="rounded-2xl bg-white p-6 sm:p-8 border border-cream-300 shadow-sm space-y-6">
        <div>
          <span className="text-xs font-bold text-forest-800 uppercase tracking-wide">
            Comparative Ablation Study
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-0.5 font-serif">
            Rule-Based Baseline vs Standalone Vision vs KisanSage Multimodal Framework
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Demonstrating why precision agriculture requires multimodal reasoning over standalone classifiers.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-cream-100 text-slate-800 font-bold border-b border-cream-200">
              <tr>
                <th className="p-3.5">Ablation Dimension</th>
                <th className="p-3.5 text-slate-500">Tier 1: Rule-Based Baseline</th>
                <th className="p-3.5 text-slate-500">Tier 2: Standalone Vision Model</th>
                <th className="p-3.5 text-forest-900 bg-forest-50/70 font-extrabold">
                  Tier 3: KisanSage AI (Multimodal)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-200">
              {metrics?.rule_baseline_comparison?.dimensions?.map((dim: any, i: number) => (
                <tr key={i} className="hover:bg-cream-50/50">
                  <td className="p-3.5 font-bold text-slate-900">{dim.criterion}</td>
                  <td className="p-3.5 text-slate-500">{dim.rule_baseline}</td>
                  <td className="p-3.5 text-slate-600">{dim.vision_only}</td>
                  <td className="p-3.5 font-semibold text-forest-900 bg-forest-50/40">
                    {dim.kisansage_framework}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Per-Class Performance Table & Confusion Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Per-Class Metrics */}
        <div className="rounded-2xl bg-white p-6 border border-cream-300 shadow-sm space-y-4">
          <h3 className="font-bold text-base text-slate-900">Per-Class Pathological Performance</h3>
          <table className="w-full text-left text-xs">
            <thead className="bg-cream-100 text-slate-700 font-bold border-b border-cream-200">
              <tr>
                <th className="p-3">Disease Class</th>
                <th className="p-3 text-right">Precision</th>
                <th className="p-3 text-right">Recall</th>
                <th className="p-3 text-right">F1-Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-200">
              {metrics?.per_class_performance?.map((cls: any, i: number) => (
                <tr key={i} className="hover:bg-cream-50">
                  <td className="p-3 font-semibold text-slate-900">{cls.class_name}</td>
                  <td className="p-3 text-right font-mono">{(cls.precision * 100).toFixed(0)}%</td>
                  <td className="p-3 text-right font-mono">{(cls.recall * 100).toFixed(0)}%</td>
                  <td className="p-3 text-right font-bold text-forest-900 font-mono">
                    {(cls.f1_score * 100).toFixed(0)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 6x6 Confusion Matrix */}
        <div className="rounded-2xl bg-white p-6 border border-cream-300 shadow-sm space-y-4">
          <h3 className="font-bold text-base text-slate-900">Pathology Confusion Matrix (Test Set N=150)</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-center text-xs font-mono">
              <thead>
                <tr className="text-slate-400 text-[10px]">
                  <th className="p-1">Pred →</th>
                  {metrics?.classes?.map((c: string, idx: number) => (
                    <th key={idx} className="p-1 truncate max-w-[60px]" title={c}>
                      C{idx + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {metrics?.confusion_matrix?.map((row: number[], rowIdx: number) => (
                  <tr key={rowIdx}>
                    <td className="p-2 font-bold text-slate-700 text-left text-[11px]">
                      C{rowIdx + 1}
                    </td>
                    {row.map((val: number, colIdx: number) => (
                      <td
                        key={colIdx}
                        className={`p-2 font-bold ${
                          rowIdx === colIdx ? 'bg-forest-100 text-forest-900' : val > 0 ? 'bg-red-50 text-red-700' : 'text-slate-300'
                        }`}
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-slate-400 text-right">Diagonal elements represent correct predictions.</p>
        </div>
      </div>

      {/* System Architecture Diagram Card */}
      <div className="rounded-2xl bg-white p-6 sm:p-8 border border-cream-300 shadow-sm space-y-5">
        <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
          <Layers className="h-5 w-5 text-forest-700" />
          <span>System End-to-End Architectural Pipeline</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-cream-50 border border-cream-200 space-y-2">
            <span className="font-bold text-forest-900 block text-[11px] uppercase tracking-wider">1. Input Ingestion</span>
            <ul className="space-y-1 text-slate-600">
              <li>• Multi-part image payload</li>
              <li>• Blur / Quality validation (Laplacian variance)</li>
              <li>• EXIF auto-rotation</li>
              <li>• Crop stage & symptoms</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-cream-50 border border-cream-200 space-y-2">
            <span className="font-bold text-forest-900 block text-[11px] uppercase tracking-wider">2. Multimodal AI</span>
            <ul className="space-y-1 text-slate-600">
              <li>• Gemini Vision Model</li>
              <li>• PlantVillage feature alignment</li>
              <li>• Etiology & Differential diagnosis</li>
              <li>• Calibrated confidence score</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-cream-50 border border-cream-200 space-y-2">
            <span className="font-bold text-forest-900 block text-[11px] uppercase tracking-wider">3. RAG Grounding</span>
            <ul className="space-y-1 text-slate-600">
              <li>• ICAR / ANGRAU corpus</li>
              <li>• Vector cosine similarity</li>
              <li>• Section-level citations</li>
              <li>• Hallucination suppression</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-forest-50 border border-forest-200 space-y-2">
            <span className="font-bold text-forest-900 block text-[11px] uppercase tracking-wider">4. Decision Support</span>
            <ul className="space-y-1 text-forest-950 font-medium">
              <li>• Open-Meteo telemetry</li>
              <li>• 5-vector composite risk</li>
              <li>• Multi-tier IPM treatment</li>
              <li>• Telugu & English audio TTS</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
