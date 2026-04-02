"""
Fraud scoring: rule overlay (PRD hard-block precedence) + lightweight ensemble-style score.
Production would plug XGBoost/LSTM/Isolation Forest behind the same interface.
"""

from __future__ import annotations

import hashlib
import time
from dataclasses import dataclass
from datetime import datetime

import numpy as np
from sklearn.ensemble import IsolationForest


# Demo blocklist: device fingerprints / IPs that always elevate risk
FRAUD_DEVICE_HINTS = frozenset({"fp_fraud_ring_alpha", "fp_known_bad"})
HIGH_RISK_MERCHANT_PREFIX = "mcc_risk_"


@dataclass
class FraudDecision:
    fraud_score: float
    confidence: float
    decision: str
    risk_tier: str
    action_taken: str
    risk_factors: list[str]


def _tabular_features(
    amount: float,
    merchant_id: str,
    device_fingerprint: str | None,
    ip_address: str | None,
    ts: datetime,
) -> np.ndarray:
    """Synthetic feature vector for isolation forest novelty signal."""
    hour = ts.hour + ts.minute / 60.0
    dev_hash = int(hashlib.sha256((device_fingerprint or "").encode()).hexdigest()[:8], 16) % 1000
    ip_octet = 0
    if ip_address:
        parts = ip_address.split(".")
        if len(parts) >= 1 and parts[0].isdigit():
            ip_octet = int(parts[0])
    merch_hash = int(hashlib.sha256(merchant_id.encode()).hexdigest()[:8], 16) % 500
    return np.array(
        [[amount / 10_000.0, hour / 24.0, dev_hash / 1000.0, ip_octet / 255.0, merch_hash / 500.0]],
        dtype=np.float64,
    )


def _isolation_score(features: np.ndarray) -> float:
    """Train a tiny IF on the fly with synthetic normal cloud + this point — v1 stand-in for unsupervised path."""
    rng = np.random.default_rng(42)
    normal = rng.normal(size=(200, features.shape[1])) * 0.15 + 0.5
    X = np.vstack([normal, features])
    iso = IsolationForest(random_state=42, contamination=0.05)
    iso.fit(X)
    raw = -iso.score_samples(features)[0]
    # map to roughly 0..1
    return float(np.clip((raw + 0.5) / 1.0, 0.0, 1.0))


def score_transaction(
    amount: float,
    currency: str,
    merchant_id: str,
    device_fingerprint: str | None,
    ip_address: str | None,
    ts: datetime,
) -> FraudDecision:
    t0 = time.perf_counter()
    risk_factors: list[str] = []

    # --- Hard rules (precedence over model) ---
    if amount >= 50_000 and currency.upper() == "USD":
        risk_factors.append("Amount exceeds $50,000 instant wire threshold (policy hard-block)")
        return FraudDecision(
            fraud_score=1.0,
            confidence=0.99,
            decision="BLOCK",
            risk_tier="CRITICAL",
            action_taken="hard_block",
            risk_factors=risk_factors,
        )

    if device_fingerprint in FRAUD_DEVICE_HINTS:
        risk_factors.append("Device fingerprint matches internal fraud watchlist")

    if merchant_id.startswith(HIGH_RISK_MERCHANT_PREFIX):
        risk_factors.append("Merchant category flagged as high-risk MCC overlay")

    if amount >= 10_000:
        risk_factors.append(f"High transaction amount ({amount:,.2f} {currency}) relative to typical retail velocity")

    features = _tabular_features(amount, merchant_id, device_fingerprint, ip_address, ts)
    model_component = _isolation_score(features)

    # Heuristic velocity proxy: round amount ending patterns (demo only)
    if int(amount) % 997 == 0 and amount > 1000:
        risk_factors.append("Amount structure matches known structuring pattern (demo heuristic)")

    rule_boost = 0.25 if device_fingerprint in FRAUD_DEVICE_HINTS else 0.0
    rule_boost += 0.15 if merchant_id.startswith(HIGH_RISK_MERCHANT_PREFIX) else 0.0
    rule_boost += min(0.2, amount / 100_000.0)

    fraud_score = float(np.clip(0.35 * model_component + 0.45 * rule_boost + 0.2 * min(amount / 25_000.0, 1.0), 0.0, 1.0))

    if not risk_factors:
        risk_factors.append("No strong rule hits; score driven primarily by anomaly ensemble component")

    # Decision matrix (PRD §5.4)
    if fraud_score < 0.2:
        decision, risk_tier, action = "APPROVE", "LOW", "auto_approve"
    elif fraud_score < 0.6:
        decision, risk_tier, action = "STEP_UP", "MEDIUM", "step_up_auth"
    elif fraud_score < 0.8:
        decision, risk_tier, action = "REVIEW", "HIGH", "soft_block"
    else:
        decision, risk_tier, action = "BLOCK", "CRITICAL", "hard_block"

    confidence = float(np.clip(0.75 + 0.2 * (1.0 - abs(fraud_score - 0.5)), 0.5, 0.98))

    _ = time.perf_counter() - t0  # latency measured at API layer including DB
    return FraudDecision(
        fraud_score=round(fraud_score, 4),
        confidence=round(confidence, 4),
        decision=decision,
        risk_tier=risk_tier,
        action_taken=action,
        risk_factors=risk_factors[:5],
    )
