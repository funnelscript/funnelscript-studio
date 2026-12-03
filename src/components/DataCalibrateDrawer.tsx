import { useState } from 'react';
import { X, Upload, Sparkles, TrendingUp, Copy, Check } from 'lucide-react';
import { SAMPLE_CAMPAIGN_CSV } from '../lib/templates';
import {
  calibrateFromCsv,
  backtestFromCsv,
  solveOptimalBudget,
  type CalibrateResponse,
  type BacktestResponse,
  type SolveResponse,
} from '../lib/studioApi';

interface DataCalibrateDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function DataCalibrateDrawer({ open, onClose }: DataCalibrateDrawerProps) {
  const [csvText, setCsvText] = useState(SAMPLE_CAMPAIGN_CSV);
  const [budget, setBudget] = useState(10000);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [calibration, setCalibration] = useState<CalibrateResponse | null>(null);
  const [backtest, setBacktest] = useState<BacktestResponse | null>(null);
  const [solveResult, setSolveResult] = useState<SolveResponse | null>(null);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setCsvText(reader.result);
    };
    reader.readAsText(file);
  };

  const handleRunPipeline = async () => {
    setLoading(true);
    setError(null);
    try {
      const cal = await calibrateFromCsv(csvText);
      setCalibration(cal);
      const [bt, solved] = await Promise.all([
        backtestFromCsv(csvText, budget),
        solveOptimalBudget(budget, cal.channels, cal.dataset_fingerprint),
      ]);
      setBacktest(bt);
      setSolveResult(solved);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleCopyFnls = () => {
    if (!calibration?.fnls_source) return;
    navigator.clipboard.writeText(calibration.fnls_source);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-2xl bg-slate-950 border-l border-slate-800 h-full flex flex-col text-slate-100">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-base text-white">CSV Calibration, Backtest & OR Budget Solver</h2>
            <p className="text-xs text-slate-400">
              Upload campaign CSV to infer Hill saturation curves, verify 50/50 holdout accuracy, and compute optimal spend.
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded hover:bg-slate-800 text-slate-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <label className="flex items-center space-x-2 px-3 py-1.5 rounded bg-slate-900 border border-slate-700 hover:bg-slate-800 cursor-pointer text-xs">
              <Upload className="w-3.5 h-3.5 text-[#B5A9FF]" />
              <span>Upload CSV</span>
              <input type="file" accept=".csv,text/csv" onChange={handleFileUpload} className="hidden" />
            </label>

            <div className="flex items-center space-x-2 text-xs">
              <span className="text-slate-400">Target Budget ($):</span>
              <input
                type="number"
                min={500}
                step={500}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value) || 1000)}
                className="w-28 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-emerald-400 font-mono"
              />
            </div>

            <button
              onClick={handleRunPipeline}
              disabled={loading}
              className="flex items-center space-x-1.5 px-4 py-1.5 rounded bg-brandStrong hover:bg-[#6248E6] text-white text-xs font-semibold disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{loading ? 'Running...' : 'Calibrate & Solve'}</span>
            </button>
          </div>

          <textarea
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            rows={7}
            className="w-full rounded bg-slate-900 border border-slate-800 p-3 font-mono text-[11px] text-slate-300 focus:outline-none focus:border-brand"
          />

          {error && (
            <div className="p-3 rounded bg-red-950/60 border border-red-700/60 text-xs text-red-200">{error}</div>
          )}

          {calibration && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded bg-slate-900 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Blended CAC</div>
                  <div className="text-lg font-bold text-white">${calibration.blended_cac.toFixed(2)}</div>
                </div>
                <div className="p-3 rounded bg-slate-900 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Avg Order Value</div>
                  <div className="text-lg font-bold text-emerald-400">${calibration.average_order_value.toFixed(2)}</div>
                </div>
                {backtest && (
                  <div className="p-3 rounded bg-slate-900 border border-slate-800">
                    <div className="text-[11px] text-slate-400">Holdout Superiority</div>
                    <div className="text-lg font-bold text-[#B5A9FF]">
                      {backtest.metrics.revenue.superiority_ratio.toFixed(2)}x vs Sheet
                    </div>
                  </div>
                )}
              </div>

              {solveResult && (
                <div className="p-3 rounded bg-slate-900 border border-slate-800 space-y-2">
                  <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-300">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>
                      Optimal Allocation (Expected Net Profit: ${solveResult.expected_net_profit.toFixed(2)})
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    {Object.entries(solveResult.optimal_allocations).map(([ch, amt]) => (
                      <div key={ch} className="flex justify-between bg-slate-950 px-2.5 py-1.5 rounded border border-slate-800">
                        <span className="text-slate-300">{ch}</span>
                        <span className="text-emerald-400 font-bold">${amt.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-semibold">Generated `.fnls` World</span>
                  <button
                    onClick={handleCopyFnls}
                    className="flex items-center space-x-1 text-[#B5A9FF] hover:text-white"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy .fnls'}</span>
                  </button>
                </div>
                <pre className="p-3 rounded bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-48">
                  {calibration.fnls_source}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
