import time
import uuid

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.api.deps import get_current_user
from app.core.config import Settings, get_settings
from app.db import models
from app.db.session import get_db
from app.schemas.transaction import AlertOut, TransactionScoreRequest, TransactionScoreResponse
from app.services.explanation import build_explanation
from app.services.fraud_engine import score_transaction

router = APIRouter(
    prefix="/transactions",
    tags=["transactions"],
    dependencies=[Depends(get_current_user)],
)


def _new_case_id() -> str:
    return f"case_{uuid.uuid4().hex[:12]}"


@router.post("/score", response_model=TransactionScoreResponse)
async def score_tx(
    body: TransactionScoreRequest,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> TransactionScoreResponse:
    t0 = time.perf_counter()
    existing = db.scalar(
        select(models.TransactionRecord)
        .options(selectinload(models.TransactionRecord.case))
        .where(models.TransactionRecord.transaction_id == body.transaction_id)
    )
    if existing:
        return TransactionScoreResponse(
            decision=existing.decision,
            fraud_score=existing.fraud_score,
            risk_tier=existing.risk_tier,
            confidence=existing.confidence,
            explanation=existing.explanation,
            case_id=existing.case.case_id if existing.case else None,
            action_taken=existing.action_taken,
            latency_ms=existing.latency_ms,
        )

    fd = score_transaction(
        amount=body.amount,
        currency=body.currency,
        merchant_id=body.merchant_id,
        device_fingerprint=body.device_fingerprint,
        ip_address=body.ip_address,
        ts=body.timestamp,
    )
    explanation = await build_explanation(settings, fd.risk_factors, fd.fraud_score, fd.decision)
    latency_ms = (time.perf_counter() - t0) * 1000.0

    case_row: models.Case | None = None
    case_public_id: str | None = None
    if fd.fraud_score >= 0.6:
        case_public_id = _new_case_id()
        case_row = models.Case(case_id=case_public_id, status="open", summary=explanation[:500])
        db.add(case_row)
        db.flush()

    rec = models.TransactionRecord(
        transaction_id=body.transaction_id,
        account_id=body.account_id,
        amount=body.amount,
        currency=body.currency,
        merchant_id=body.merchant_id,
        device_fingerprint=body.device_fingerprint,
        ip_address=body.ip_address,
        ts=body.timestamp,
        fraud_score=fd.fraud_score,
        confidence=fd.confidence,
        decision=fd.decision,
        risk_tier=fd.risk_tier,
        explanation=explanation,
        action_taken=fd.action_taken,
        latency_ms=round(latency_ms, 2),
        case_id_fk=case_row.id if case_row else None,
    )
    db.add(rec)

    if fd.fraud_score >= 0.2:
        priority = int(min(100, fd.fraud_score * 100))
        alert = models.Alert(
            transaction_id=body.transaction_id,
            fraud_score=fd.fraud_score,
            risk_tier=fd.risk_tier,
            decision=fd.decision,
            explanation=explanation,
            priority=priority,
            case_id_fk=case_row.id if case_row else None,
        )
        db.add(alert)

    db.commit()

    return TransactionScoreResponse(
        decision=fd.decision,
        fraud_score=fd.fraud_score,
        risk_tier=fd.risk_tier,
        confidence=fd.confidence,
        explanation=explanation,
        case_id=case_public_id,
        action_taken=fd.action_taken,
        latency_ms=round(latency_ms, 2),
    )


@router.get("/alerts", response_model=list[AlertOut])
def list_alerts(limit: int = 50, db: Session = Depends(get_db)) -> list[AlertOut]:
    rows = db.scalars(
        select(models.Alert)
        .options(selectinload(models.Alert.case))
        .order_by(models.Alert.priority.desc(), models.Alert.created_at.desc())
        .limit(limit)
    ).all()
    out: list[AlertOut] = []
    for a in rows:
        case_id = None
        if a.case_id_fk and a.case:
            case_id = a.case.case_id
        out.append(
            AlertOut(
                id=str(a.id),
                transaction_id=a.transaction_id,
                fraud_score=a.fraud_score,
                risk_tier=a.risk_tier,
                decision=a.decision,
                explanation=a.explanation,
                acknowledged=a.acknowledged,
                priority=a.priority,
                case_id=case_id,
                created_at=a.created_at,
            )
        )
    return out
