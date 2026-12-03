import { resolveApiBaseUrl } from './simulator';

export interface CalibratedChannelSummary {
  channel_id: string;
  v_max: number;
  k_sat: number;
  alpha: number;
  r_squared: number;
  empirical_cac: number;
  min_spend: number;
  max_spend: number;
}

export interface CalibrateResponse {
  campaign_name: string;
  observation_days: number;
  dataset_fingerprint: string;
  blended_cac: number;
  average_order_value: number;
  channels: CalibratedChannelSummary[];
  fnls_source: string;
}

export interface BacktestResponse {
  campaign_name: string;
  total_days: number;
  calibration_days: number;
  holdout_days: number;
  metrics: {
    revenue: {
      ground_truth_mean: number;
      funnelscript_mape: number;
      spreadsheet_mape: number;
      superiority_ratio: number;
    };
  };
}

export interface SolveResponse {
  status: string;
  optimal_allocations: Record<string, number>;
  expected_revenue: number;
  expected_net_profit: number;
  expected_blended_cac: number;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const resp = await fetch(`${resolveApiBaseUrl()}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = (await resp.json()) as T & { error?: string };
  if (!resp.ok) {
    throw new Error(data.error ?? `HTTP ${resp.status}`);
  }
  return data;
}

export async function calibrateFromCsv(csv: string, campaignName = 'Studio_Calibrated'): Promise<CalibrateResponse> {
  return postJson<CalibrateResponse>('/api/calibrate', { csv, campaign_name: campaignName });
}

export async function backtestFromCsv(csv: string, initialCash = 10000): Promise<BacktestResponse> {
  return postJson<BacktestResponse>('/api/backtest', { csv, split_ratio: 0.5, initial_cash: initialCash });
}

export async function solveOptimalBudget(
  totalBudget: number,
  channels: CalibratedChannelSummary[],
  datasetFingerprint: string
): Promise<SolveResponse> {
  return postJson<SolveResponse>('/api/solve', {
    total_budget: totalBudget,
    channels: channels.map((ch) => ({
      channel_id: ch.channel_id,
      v_max: Math.max(ch.v_max, 1),
      k_sat: Math.max(ch.k_sat, 1),
      alpha: Math.min(Math.max(ch.alpha, 0.05), 1.0),
      min_spend: 0,
      max_spend: totalBudget,
      empirical_support: {
        min_observed_spend: ch.min_spend,
        max_observed_spend: Math.max(ch.max_spend, ch.min_spend + 1),
        observations_count: 14,
      },
    })),
    lineage: {
      dataset_fingerprint: datasetFingerprint,
      currency: 'USD',
      population_hash: 'studio-session',
    },
  });
}
