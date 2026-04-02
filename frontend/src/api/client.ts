import type {
  Alert,
  AuthResponse,
  CaseRow,
  TransactionScoreRequest,
  TransactionScoreResponse,
  User,
} from "./types";

const TOKEN_KEY = "aifide_token";

function baseUrl(): string {
  const env = import.meta.env.VITE_API_URL;
  if (env && env.length > 0) return env.replace(/\/$/, "");
  return "";
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

function authHeaders(): Record<string, string> {
  const t = getStoredToken();
  if (t) return { Authorization: `Bearer ${t}` };
  return {};
}

function parseErrorMessage(text: string, fallback: string): string {
  try {
    const j = JSON.parse(text) as { detail?: unknown };
    const d = j.detail;
    if (typeof d === "string") return d;
    if (Array.isArray(d)) {
      return d
        .map((x) => (typeof x === "object" && x && "msg" in x ? String((x as { msg: string }).msg) : String(x)))
        .join(", ");
    }
  } catch {
    /* ignore */
  }
  return text || fallback;
}

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!res.ok) {
    throw new Error(parseErrorMessage(text, res.statusText));
  }
  return JSON.parse(text) as T;
}

export async function registerRequest(email: string, password: string, full_name?: string): Promise<AuthResponse> {
  const res = await fetch(`${baseUrl()}/v1/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, full_name: full_name || null }),
  });
  return parseJson<AuthResponse>(res);
}

export async function loginRequest(email: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${baseUrl()}/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return parseJson<AuthResponse>(res);
}

export async function fetchMe(): Promise<User> {
  const res = await fetch(`${baseUrl()}/v1/auth/me`, { headers: { ...authHeaders() } });
  return parseJson<User>(res);
}

export async function scoreTransaction(
  body: TransactionScoreRequest
): Promise<TransactionScoreResponse> {
  const res = await fetch(`${baseUrl()}/v1/transactions/score`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(body),
  });
  return parseJson<TransactionScoreResponse>(res);
}

export async function fetchAlerts(): Promise<Alert[]> {
  const res = await fetch(`${baseUrl()}/v1/transactions/alerts`, { headers: { ...authHeaders() } });
  return parseJson<Alert[]>(res);
}

export async function fetchCases(): Promise<CaseRow[]> {
  const res = await fetch(`${baseUrl()}/v1/cases`, { headers: { ...authHeaders() } });
  return parseJson<CaseRow[]>(res);
}

export async function fetchHealth(): Promise<{ status: string; service: string }> {
  const res = await fetch(`${baseUrl()}/v1/health`);
  return parseJson(res);
}
