from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db import models
from app.db.session import get_db
from app.schemas.transaction import CaseOut

router = APIRouter(
    prefix="/cases",
    tags=["cases"],
    dependencies=[Depends(get_current_user)],
)


@router.get("", response_model=list[CaseOut])
def list_cases(limit: int = 50, db: Session = Depends(get_db)) -> list[CaseOut]:
    rows = db.scalars(select(models.Case).order_by(models.Case.created_at.desc()).limit(limit)).all()
    result: list[CaseOut] = []
    for c in rows:
        n = db.scalar(select(func.count()).select_from(models.Alert).where(models.Alert.case_id_fk == c.id)) or 0
        result.append(
            CaseOut(
                id=str(c.id),
                case_id=c.case_id,
                status=c.status,
                summary=c.summary,
                created_at=c.created_at,
                alert_count=int(n),
            )
        )
    return result
