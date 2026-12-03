import type { StrategyAST } from '../types';

export interface StrategyTemplate {
  id: string;
  label: string;
  description: string;
  ast: StrategyAST;
}

export const SAMPLE_CAMPAIGN_CSV = [
  'date,channel,spend,impressions,clicks,conversions,revenue',
  '2026-01-01,Meta_Ads,420.0,12000,540,22,1980.0',
  '2026-01-02,Meta_Ads,480.0,13500,590,25,2250.0',
  '2026-01-03,Meta_Ads,520.0,14100,610,27,2430.0',
  '2026-01-04,Meta_Ads,610.0,15800,670,29,2610.0',
  '2026-01-05,Meta_Ads,700.0,17200,710,30,2700.0',
  '2026-01-06,Meta_Ads,780.0,18500,740,31,2790.0',
  '2026-01-07,Meta_Ads,850.0,19200,760,31,2790.0',
  '2026-01-01,Google_Search,300.0,6200,410,24,2160.0',
  '2026-01-02,Google_Search,340.0,6800,440,26,2340.0',
  '2026-01-03,Google_Search,390.0,7400,480,28,2520.0',
  '2026-01-04,Google_Search,450.0,8100,510,29,2610.0',
  '2026-01-05,Google_Search,510.0,8900,540,31,2790.0',
  '2026-01-06,Google_Search,560.0,9400,560,32,2880.0',
  '2026-01-07,Google_Search,620.0,9900,580,33,2970.0',
].join('\n');

export const STRATEGY_TEMPLATES: StrategyTemplate[] = [
  {
    id: 'ecommerce_d2c',
    label: 'E-Commerce D2C',
    description: 'Paid Meta traffic -> Landing Page -> 2h Cart Abandonment Email',
    ast: {
      $schema: 'https://marketing-lang.org',
      strategy_name: 'ECommerce_Black_Friday_2026',
      metadata: { author: 'Marketing Systems Engineer', industry: 'Consumer Electronics', currency: 'USD' },
      environment: { market_volatility: 'high', competitor_activity: 'aggressive' },
      entities: {
        budgets: { total_budget: 25000, max_cpc_limit: 1.2, initial_cash: 12000, settlement_delay_days: 3 },
        audiences: [
          {
            id: 'aud_01',
            name: 'Tech Enthusiasts',
            type: 'cold',
            estimated_size: 500000,
            attributes: { brand_affinity: 0.65, price_sensitivity: 0.4, fomo_index: 0.75 },
          },
        ],
        touchpoints: [
          { id: 'tp_meta_ads', type: 'paid_traffic', platform: 'Meta', base_cpc: 0.45, ad_creative_score: 0.85 },
          { id: 'tp_landing_page', type: 'conversion_surface', base_conversion_rate: 0.045 },
          { id: 'tp_cart_email', type: 'retargeting_channel', medium: 'Email', base_open_rate: 0.28 },
        ],
      },
      logic_flow: [
        { step: 1, action: 'TriggerTraffic', source: 'aud_01', via: 'tp_meta_ads', destination: 'tp_landing_page' },
        {
          step: 2,
          type: 'ConditionalBranch',
          condition: { user_action: 'AbandonCart', time_elapsed: '2h' },
          true_branch: [
            {
              action: 'ExecuteRetargeting',
              channel: 'tp_cart_email',
              payload: { offer_type: 'Scarcity_With_Discount', discount_percentage: 15 },
              expected_impact: { conversion_boost: 0.021 },
            },
          ],
          false_branch: [{ action: 'DoNothing' }],
        },
      ],
      simulation_engine: {
        engine_type: 'Agent-Based_Monte_Carlo',
        parameters: { virtual_agents_count: 50000, timeframe_days: 14, randomness_factor_sigma: 0.15 },
        output_metrics_requested: ['ROAS_Distribution', 'CAC_Distribution', 'Working_Capital_Ruin_Probability'],
      },
    },
  },
  {
    id: 'saas_plg',
    label: 'SaaS Product-Led Growth',
    description: 'Search Intent -> Free Trial Signup -> 24h Onboarding Nudge',
    ast: {
      $schema: 'https://marketing-lang.org',
      strategy_name: 'SaaS_PLG_Trial_Funnel',
      metadata: { author: 'Growth Engineering', industry: 'B2B SaaS', currency: 'USD' },
      environment: { market_volatility: 'moderate', competitor_activity: 'moderate' },
      entities: {
        budgets: { total_budget: 18000, max_cpc_limit: 2.5, initial_cash: 20000, settlement_delay_days: 2 },
        audiences: [
          {
            id: 'aud_founders',
            name: 'SaaS Operators',
            type: 'warm',
            estimated_size: 120000,
            attributes: { brand_affinity: 0.72, price_sensitivity: 0.35, fomo_index: 0.55 },
          },
        ],
        touchpoints: [
          { id: 'tp_search_ads', type: 'paid_traffic', platform: 'Google', base_cpc: 1.4, ad_creative_score: 0.88 },
          { id: 'tp_signup_flow', type: 'conversion_surface', base_conversion_rate: 0.075 },
          { id: 'tp_onboarding_email', type: 'retargeting_channel', medium: 'Email', base_open_rate: 0.42 },
        ],
      },
      logic_flow: [
        { step: 1, action: 'TriggerTraffic', source: 'aud_founders', via: 'tp_search_ads', destination: 'tp_signup_flow' },
        {
          step: 2,
          type: 'ConditionalBranch',
          condition: { user_action: 'TrialInactive', time_elapsed: '24h' },
          true_branch: [
            {
              action: 'ExecuteRetargeting',
              channel: 'tp_onboarding_email',
              payload: { offer_type: 'Guided_Setup_Call', discount_percentage: 0 },
              expected_impact: { conversion_boost: 0.032 },
            },
          ],
          false_branch: [{ action: 'DoNothing' }],
        },
      ],
      simulation_engine: {
        engine_type: 'Agent-Based_Monte_Carlo',
        parameters: { virtual_agents_count: 25000, timeframe_days: 30, randomness_factor_sigma: 0.12 },
        output_metrics_requested: ['ROAS_Distribution', 'CAC_Distribution', 'Working_Capital_Ruin_Probability'],
      },
    },
  },
  {
    id: 'leadgen_b2b',
    label: 'B2B LeadGen & Sales',
    description: 'LinkedIn/Meta Ads -> Lead Form -> Rapid Qualification Follow-up',
    ast: {
      $schema: 'https://marketing-lang.org',
      strategy_name: 'B2B_LeadGen_Pipeline',
      metadata: { author: 'Demand Gen', industry: 'Enterprise Services', currency: 'USD' },
      environment: { market_volatility: 'low', competitor_activity: 'moderate' },
      entities: {
        budgets: { total_budget: 15000, max_cpc_limit: 3.2, initial_cash: 15000, settlement_delay_days: 5 },
        audiences: [
          {
            id: 'aud_execs',
            name: 'VP Marketing Cohort',
            type: 'cold',
            estimated_size: 80000,
            attributes: { brand_affinity: 0.55, price_sensitivity: 0.25, fomo_index: 0.45 },
          },
        ],
        touchpoints: [
          { id: 'tp_paid_social', type: 'paid_traffic', platform: 'Meta', base_cpc: 1.85, ad_creative_score: 0.8 },
          { id: 'tp_lead_form', type: 'conversion_surface', base_conversion_rate: 0.06 },
          { id: 'tp_sms_followup', type: 'retargeting_channel', medium: 'SMS', base_open_rate: 0.65 },
        ],
      },
      logic_flow: [
        { step: 1, action: 'TriggerTraffic', source: 'aud_execs', via: 'tp_paid_social', destination: 'tp_lead_form' },
        {
          step: 2,
          type: 'ConditionalBranch',
          condition: { user_action: 'FormIncomplete', time_elapsed: '1h' },
          true_branch: [
            {
              action: 'ExecuteRetargeting',
              channel: 'tp_sms_followup',
              payload: { offer_type: 'Case_Study_Download', discount_percentage: 0 },
              expected_impact: { conversion_boost: 0.025 },
            },
          ],
          false_branch: [{ action: 'DoNothing' }],
        },
      ],
      simulation_engine: {
        engine_type: 'Agent-Based_Monte_Carlo',
        parameters: { virtual_agents_count: 20000, timeframe_days: 21, randomness_factor_sigma: 0.1 },
        output_metrics_requested: ['ROAS_Distribution', 'CAC_Distribution', 'Working_Capital_Ruin_Probability'],
      },
    },
  },
];
