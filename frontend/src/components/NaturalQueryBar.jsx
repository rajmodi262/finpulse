import React, { useState } from 'react';
import { 
  Search, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle, 
  FileText,
  HelpCircle,
  ExternalLink
} from 'lucide-react';
import { executeLocalNlpQuery } from '../services/api';

export default function NaturalQueryBar({ onSelectDocument, setActiveTab }) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [queryResult, setQueryResult] = useState(null);

  const samplePrompts = [
    "show blocked invoices",
    "high risk anomalies",
    "variances in US01",
    "weekend postings",
    "first digit distribution",
    "vendor Heraeus"
  ];

  const handleExecute = async (promptText) => {
    const textToRun = promptText || query;
    if (!textToRun.trim()) return;

    try {
      setLoading(true);
      const res = await executeLocalNlpQuery(textToRun);
      setQueryResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel p-4 rounded-xl border border-cyan-500/20 shadow-lg shadow-cyan-950/20">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-cyan-950/80 border border-cyan-800/60 text-cyan-400">
          <Sparkles className="w-4 h-4" />
        </div>

        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Ask FinPulse (e.g. 'show blocked invoices', 'high risk anomalies', 'variances in US01')..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleExecute()}
            className="w-full bg-slate-900/90 border border-slate-700/80 rounded-lg pl-3 pr-24 py-2 text-xs text-cyan-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
          />
          <button
            onClick={() => handleExecute()}
            disabled={loading}
            className="absolute right-1.5 top-1.5 px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded-md text-xs font-semibold flex items-center gap-1 transition-all disabled:opacity-50"
          >
            <span>Query</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Suggested Chips */}
      <div className="mt-2.5 flex items-center gap-2 overflow-x-auto text-[11px]">
        <span className="text-slate-500 font-mono uppercase text-[10px] flex-shrink-0">Quick Queries:</span>
        {samplePrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => { setQuery(p); handleExecute(p); }}
            className="px-2 py-0.5 rounded-full bg-slate-900 text-slate-400 hover:text-cyan-300 hover:border-cyan-600/50 border border-slate-800 transition-all flex-shrink-0 font-mono"
          >
            "{p}"
          </button>
        ))}
      </div>

      {/* Query Result Preview Box */}
      {queryResult && (
        <div className="mt-4 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 animate-fadeIn">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono text-[10px] font-bold">
                Intent: {queryResult.intent}
              </span>
              <span className="text-xs text-slate-300 font-medium">
                {queryResult.message}
              </span>
            </div>
            <button 
              onClick={() => setQueryResult(null)}
              className="text-[10px] text-slate-500 hover:text-slate-300 font-mono"
            >
              Dismiss
            </button>
          </div>

          {/* Render preview snippets depending on data_type */}
          {queryResult.data_type === 'exceptions' && (
            <div className="flex flex-wrap gap-2 mt-2">
              {(queryResult.result || []).map((exc, i) => (
                <div key={i} className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-[11px] flex items-center gap-3">
                  <span className="font-mono font-bold text-cyan-300">{exc.doc_no}</span>
                  <span className="text-slate-300">{exc.vendor_name}</span>
                  <span className="font-mono text-slate-200">${exc.amount?.toLocaleString()}</span>
                  <button 
                    onClick={() => { onSelectDocument(exc.doc_no); setActiveTab('doc_inspector'); }}
                    className="text-cyan-400 hover:underline flex items-center gap-0.5 ml-2"
                  >
                    View <ExternalLink className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {queryResult.data_type === 'anomalies' && (
            <div className="flex flex-wrap gap-2 mt-2">
              {(queryResult.result || []).slice(0, 5).map((anom, i) => (
                <div key={i} className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-[11px] flex items-center gap-2">
                  <span className="font-mono font-bold text-rose-400">{anom.belnr}</span>
                  <span className="text-slate-400 font-mono">${anom.amount?.toLocaleString()}</span>
                  <span className="text-slate-300">{anom.risk_triggers?.[0]}</span>
                  <button 
                    onClick={() => { onSelectDocument(anom.belnr); setActiveTab('doc_inspector'); }}
                    className="text-cyan-400 hover:underline flex items-center gap-0.5 ml-2"
                  >
                    Audit <ExternalLink className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {queryResult.data_type === 'document' && queryResult.result && (
            <div className="mt-2 p-2 rounded bg-slate-900 border border-slate-800 text-xs flex items-center justify-between font-mono">
              <span className="text-cyan-300 font-bold">Doc #{queryResult.result.header?.BELNR} ({queryResult.result.header?.BLART})</span>
              <span className="text-slate-400">Total: ${queryResult.result.total_debit?.toLocaleString()}</span>
              <button 
                onClick={() => { onSelectDocument(queryResult.result.header?.BELNR); setActiveTab('doc_inspector'); }}
                className="px-2 py-0.5 rounded bg-cyan-600 text-white font-semibold flex items-center gap-1"
              >
                Inspect Full Document <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
