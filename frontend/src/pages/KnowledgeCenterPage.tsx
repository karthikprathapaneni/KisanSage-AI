import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Search,
  ExternalLink,
  Upload,
  FileText,
  Building,
  Tag,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';

export const KnowledgeCenterPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>('Rice blast fungicide application');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState<boolean>(false);
  const [docsMeta, setDocsMeta] = useState<any>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const results = await api.searchKnowledge(searchQuery);
      setSearchResults(results);
    } catch (err) {
      console.error(err);
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const meta = await api.getKnowledgeDocs();
        setDocsMeta(meta);
        // Initial search
        const initialHits = await api.searchKnowledge('Rice blast');
        setSearchResults(initialHits);
      } catch (e) {
        console.error(e);
      }
    };
    fetchDocs();
  }, []);

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-forest-100 text-forest-800 px-3 py-1 text-xs font-bold mb-2">
          <BookOpen className="h-3.5 w-3.5 text-forest-700" />
          <span>Retrieval-Augmented Generation (RAG) Corpus</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-serif">
          Agricultural Knowledge Center
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Curated corpus of peer-reviewed package of practices from the Indian Council of Agricultural Research (ICAR),
          ANGRAU, TNAU, and FAO with vector embedding retrieval.
        </p>
      </div>

      {/* Search Header */}
      <div className="rounded-2xl bg-white p-6 border border-cream-300 shadow-sm space-y-4">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search diseases, active ingredients, biological controls, or IPM guidelines..."
              className="w-full rounded-xl border border-cream-300 bg-cream-50/50 px-4 py-3 pl-10 text-xs sm:text-sm focus:border-forest-600 focus:outline-none"
            />
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="rounded-xl bg-forest-800 px-6 py-3 text-xs sm:text-sm font-bold text-white hover:bg-forest-900 transition shadow-sm"
          >
            {searching ? 'Querying...' : 'Semantic Search'}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-semibold text-slate-700">Quick Searches:</span>
          {['Rice Blast Tricyclazole', 'Tomato Early Blight Mancozeb', 'Cotton Leaf Curl Whitefly', 'Chilli Anthracnose'].map((term, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setSearchQuery(term);
                api.searchKnowledge(term).then(setSearchResults);
              }}
              className="rounded-full bg-cream-100 hover:bg-cream-200 px-2.5 py-1 text-slate-700 font-medium"
            >
              {term}
            </button>
          ))}
        </div>
      </div>

      {/* Results & Docs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Search Results (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Retrieved Evidence Chunks ({searchResults.length})</span>
            <span>Ranked by Cosine Similarity</span>
          </div>

          {searchResults.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-white border border-cream-300 text-slate-400 text-xs">
              No matching agricultural knowledge chunks retrieved for this query.
            </div>
          ) : (
            searchResults.map((r, i) => (
              <div key={i} className="rounded-2xl bg-white p-6 border border-cream-300 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-forest-100 text-forest-800 uppercase">
                      {r.crop}
                    </span>
                    <span className="text-xs font-bold text-slate-900">{r.organization}</span>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    Relevance: {Math.round(r.similarity_score * 100)}%
                  </span>
                </div>

                <h3 className="font-bold text-base text-slate-900">{r.section}</h3>
                <p className="text-xs text-slate-500 font-serif italic">{r.document_title}</p>

                <div className="p-3.5 rounded-xl bg-cream-50/70 text-xs text-slate-800 leading-relaxed font-mono whitespace-pre-line border border-cream-200">
                  {r.content}
                </div>

                {r.reference_url && (
                  <div className="pt-2 flex justify-end">
                    <a
                      href={r.reference_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-forest-800 hover:underline"
                    >
                      <span>Official Institute Reference Portal</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Right Column: Indexed Document Collection Meta (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl bg-white p-6 border border-cream-300 shadow-sm space-y-4">
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <Building className="h-4 w-4 text-forest-700" />
              <span>Grounded Knowledge Sources</span>
            </h3>

            <div className="space-y-3">
              {docsMeta?.documents?.map((doc: any, i: number) => (
                <div key={i} className="p-3 rounded-xl border border-cream-200 bg-cream-50/50 space-y-1 text-xs">
                  <span className="font-bold text-slate-900 block">{doc.title}</span>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>{doc.organization}</span>
                    <span className="font-semibold text-forest-800">{doc.crop}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-cream-200 flex justify-between text-xs text-slate-500 font-semibold">
              <span>Total Documents: {docsMeta?.total_documents || 5}</span>
              <span>Total Chunks: {docsMeta?.total_chunks || 12}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
