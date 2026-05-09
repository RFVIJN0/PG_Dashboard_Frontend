export type TransactionLabel = 'LEGITIMATE' | 'SUSPICIOUS' | 'CRITICAL';

export type HexString = `0x${string}` | `0X${string}`;

export type USD_Value = `$${number}`

// *************************
// /api/stats/transactions
// *************************

export interface TransactionQuery {
    page:                       number;
    page_size:                  number;
    risk_level?:                TransactionLabel;
    token_symbol?:              string;
}

export interface AnalysisSummary {
    execution_analysis:         string;
    intent_analysis:            string;
    submitter_analysis:         string;
}

export interface AI_Analysis {
    analysis_summary:           AnalysisSummary;
    confidence_score:           string;
    primary_reason:             string;
    risk_level:                 TransactionLabel;
}

export interface Case {
    number:                     number;
    ai_analysis:                AI_Analysis;
    block_number:               number;
    completion_tokens:          number;
    data_time:                  number;
    enrich_time:                number;
    execution_status:           string;
    extracted_risk_level:       TransactionLabel;
    ground_truth:               number;
    ground_truth_label:         TransactionLabel;
    owner:                      HexString;  
    permit_raw_value:           number;
    permit_transfer_ratio:      string;
    permit_usd_value:           USD_Value;
    pred_label:                 number;
    prompt_tokens:              number;
    reasoning_time:             number;
    relayer:                    HexString;
    relayer_nametag:            string;
    spender:                    HexString;
    spender_nametag:            string;
    submitter:                  HexString;
    submitter_nametag:          string;
    timestamp:                  number;
    token_address:              HexString;
    token_symbol:               string;
    total_tokens:               number;
    transfer_raw_value:         number;
    transfer_to:                HexString;
    transfer_to_nametag:        string;
    transfer_type:              string;
    transfer_usd_value:         USD_Value;
    tx_hash:                    HexString;
    validity_period:            string;
}

export interface TransactionsStats {
    items:                      Case[];
    page:                       number;
    page_size:                  number;
    total:                      number;
    total_pages:                number;
}

// *************************
// /api/stats/transactions/{tx_hash}
// *************************

export interface TransactionDetails extends Case {};

// *************************
// /api/stats/overview
// *************************

export type RiskLevels = {
    [label in TransactionLabel]?: number;
}

export interface OverviewData {
    total_transactions:         number;
    malicious_predicted:        number;
    malicious_ground_truth:     number;
    risk_level_breakdown:       RiskLevels
    precision:                  number;
    recall:                     number;
    f1_score:                   number;
    false_positive_cases:       number;
    avg_tokens_per_tx:          number;
    avg_reasoning_time_sec:     number;
}

// *************************
// /api/stats/monthly
// *************************

export interface MonthlyData {
    Period:                     string;
    Total_Tx:                   number;
    Phishing_Tx_Count:          number;
    Phishing_Tx_Pct:            number;
    Sub_L0:                     number;
    Sub_L1:                     number;
    Sub_L2:                     number;
    Spender_L0:                 number;
    Spender_L1:                 number;
    Spender_L2:                 number;
    Unlabeled_Relayer_Count:    number;
}

export interface MonthlyStats {
    total_months:               number;
    data:                       MonthlyData[];
}

// *************************
// /api/stats/efficiency
// *************************

export type AgentModel = 'Claude-4.5-Sonnet' | 'DeepSeek-V3.2' | 'GPT-5.4' | 'Gemini-3-Flash' | 'Qwen3-Max' | string;

export interface BasicStats {
    max:                        number;
    mean:                       number;
    median:                     number;
    min:                        number;
    n:                          number;
}

export interface RawEfficiencyData {
    completion_tokens:          number[];
    costs:                      number[];
    prompt_tokens:              number[];
    reasoning_times:            number[];
    total_tokens:               number[];
}

export interface EfficiencyData {
    n:                          number;
    raw:                        RawEfficiencyData;
    completion_tokens:          BasicStats;
    cost_per_report:            BasicStats;
    prompt_tokens:              BasicStats;
    reasoning_time:             BasicStats;
    total_tokens:               BasicStats;
}

export type EfficiencyStats = {
    [model in AgentModel]: EfficiencyData;
}


// *************************
// /api/fp_cases
// *************************

export interface FPCasesStats {
    items: Case[];
    total: number;
}


// *************************
// BarChartData
// *************************

export interface BarChartDataset {
    data: number[];
    backgroundColor: string[];
    borderWidth: number;
    borderColor: string;
    hoverOffset: number;
}

export type RiskColormap = {
    [label in TransactionLabel]: string;
}

export interface BarChartData {
    labels: string[];
    datasets: BarChartDataset[]
}

