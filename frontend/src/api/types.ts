export type TransactionScoreRequest = {
  transaction_id: string;
  account_id: string;
  amount: number;
  currency: string;
  merchant_id: string;
  device_fingerprint?: string | null;
  ip_address?: string | null;
  timestamp: string;
};

export type TransactionScoreResponse = {
  decision: string;
  fraud_score: number;
  risk_tier: string;
  confidence: number;
  explanation: string;
  case_id: string | null;
  action_taken: string;
  latency_ms: number;
};

export type Alert = {
  id: string;
  transaction_id: string;
  fraud_score: number;
  risk_tier: string;
  decision: string;
  explanation: string;
  acknowledged: boolean;
  priority: number;
  case_id: string | null;
  created_at: string;
};

export type CaseRow = {
  id: string;
  case_id: string;
  status: string;
  summary: string | null;
  created_at: string;
  alert_count: number;
};

export type User = {
  id: string;
  email: string;
  full_name: string | null;
};

export type AuthResponse = {
  access_token: string;
  token_type: string;
  user: User;
};
