from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.security import create_access_token, hash_password, verify_password
from app.db import models
from app.db.session import get_db
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse, UserOut
from app.api.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse)
def register(
    body: RegisterRequest,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> TokenResponse:
    email = body.email.lower().strip()
    if db.scalar(select(models.User).where(models.User.email == email)):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="An account with this email already exists")
    user = models.User(
        email=email,
        hashed_password=hash_password(body.password),
        full_name=(body.full_name or "").strip() or None,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token(str(user.id), settings)
    return TokenResponse(
        access_token=token,
        user=UserOut(id=str(user.id), email=user.email, full_name=user.full_name),
    )


@router.post("/login", response_model=TokenResponse)
def login(
    body: LoginRequest,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> TokenResponse:
    email = body.email.lower().strip()
    user = db.scalar(select(models.User).where(models.User.email == email))
    if user is None or not verify_password(body.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Wrong email or password")
    token = create_access_token(str(user.id), settings)
    return TokenResponse(
        access_token=token,
        user=UserOut(id=str(user.id), email=user.email, full_name=user.full_name),
    )


@router.get("/me", response_model=UserOut)
def me(user: Annotated[models.User, Depends(get_current_user)]) -> UserOut:
    return UserOut(id=str(user.id), email=user.email, full_name=user.full_name)
