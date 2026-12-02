import React, { useEffect, useState } from 'react';
import {
  FileText,
  Download,
  Share2,
  Printer,
  Calendar,
  ExternalLink,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { api, resolveBackendUrl } from '../services/api';
import { ReportItem } from '../types';

export const ReportsHistoryPage: React.FC = () => {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      try {
        const list = await api.getReports();
        setReports(list);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const handlePrint = (url: string) => {
    const win = window.open(resolveBackendUrl(url), '_blank');
    if (win) {
      win.focus();
    }
  };

  const handleShare = (report: ReportItem) => {
    const resolved = resolveBackendUrl(report.download_url);
    const fullUrl = /^https?:\/\//i.test(resolved) ? resolved : window.location.origin + resolved;
    if (navigator.share) {
      navigator.share({
        title: report.title,
        text: `KisanSage AI Crop Health Report #${report.report_number}`,
        url: fullUrl
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(fullUrl);
      alert('Report download link copied to clipboard!');
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-forest-100 text-forest-800 px-3 py-1 text-xs font-bold mb-2">
          <FileText className="h-3.5 w-3.5 text-forest-700" />
          <span>Official Agronomic Documentation</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-serif">
          Reports & Diagnostic History
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Download, print, or share certified university-grade PDF Crop Health Advisories containing visual observations,
          pathogen severity, multi-tier IPM treatment plans, and ICAR citations.
        </p>
      </div>

      {/* Reports List */}
      <div className="rounded-2xl bg-white border border-cream-300 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-cream-200 flex items-center justify-between">
          <h3 className="font-bold text-base text-slate-900">Generated Crop Health Advisories</h3>
          <span className="text-xs font-bold text-forest-800 bg-forest-50 px-2.5 py-1 rounded-full border border-forest-200">
            {reports.length} Reports Logged
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500">Loading Report Vault...</div>
        ) : reports.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <FileText className="mx-auto h-10 w-10 text-slate-300" />
            <p className="text-xs">No reports generated yet.</p>
            <p className="text-[11px] text-slate-400">
              Run a diagnosis in the AI Crop Doctor module to generate and export your first PDF Crop Health Report.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-cream-200">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="p-6 hover:bg-cream-50/50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-forest-800 font-mono">
                      #{rep.report_number}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="text-xs text-slate-400">{rep.created_at.substring(0, 10)}</span>
                  </div>
                  <h4 className="font-bold text-base text-slate-900">{rep.title}</h4>
                  <p className="text-xs text-slate-500">
                    Includes AI Observation, Severity Index, Weather Context & Recovery Protocol.
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <a
                    href={resolveBackendUrl(rep.download_url)}
                    download
                    className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-forest-900 transition shadow-sm"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download PDF</span>
                  </a>

                  <button
                    onClick={() => handlePrint(rep.download_url)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-cream-100 transition shadow-sm"
                    title="Print Report"
                  >
                    <Printer className="h-3.5 w-3.5 text-slate-500" />
                    <span>Print</span>
                  </button>

                  <button
                    onClick={() => handleShare(rep)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-cream-100 transition shadow-sm"
                    title="Share Report"
                  >
                    <Share2 className="h-3.5 w-3.5 text-slate-500" />
                    <span>Share</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
