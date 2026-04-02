from datetime import datetime

from pydantic import BaseModel, Field


class TransactionScoreRequest(BaseModel):
    transaction_id: str = Field(..., examples=["txn_abc123"])
    account_id: str = Field(..., examples=["acc_456"])
    amount: float = Field(..., examples=[4999.0])
    currency: str = Field(default="USD", max_length=8)
    merchant_id: str = Field(..., examples=["mcc_7011"])
    device_fingerprint: str | None = Field(default=None, examples=["fp_xyz"])
    ip_address: str | None = Field(default=None, examples=["1.2.3.4"])
    timestamp: datetime = Field(..., description="ISO-8601 transaction time")


class TransactionScoreResponse(BaseModel):
    decision: str
    fraud_score: float
    risk_tier: str
    confidence: float
    explanation: str
    case_id: str | None
    action_taken: str
    latency_ms: float


class AlertOut(BaseModel):
    id: str
    transaction_id: str
    fraud_score: float
    risk_tier: str
    decision: str
    explanation: str
    acknowledged: bool
    priority: int
    case_id: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class CaseOut(BaseModel):
    id: str
    case_id: str
    status: str
    summary: str | None
    created_at: datetime
    alert_count: int = 0

    model_config = {"from_attributes": True}


class HealthResponse(BaseModel):
    status: str
    service: str
