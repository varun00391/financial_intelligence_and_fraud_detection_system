from fastapi import APIRouter

from app.core.config import get_settings
from app.schemas.transaction import HealthResponse

router = APIRouter(tags=["health"])


@router.get("", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(status="ok", service=get_settings().app_name)
