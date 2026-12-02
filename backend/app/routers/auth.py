from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import clear_session, current_user, hash_password, set_session, verify_password
from app.config import get_settings
from app.db import get_db
from app.models import Profile, User
from app.ratelimit import login_limiter
from app.schemas import Credentials, UserOut

router = APIRouter(prefix="/auth", tags=["auth"])


def client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    return forwarded.split(",")[0].strip() or (request.client.host if request.client else "unknown")


def user_out(user: User) -> UserOut:
    return UserOut(id=user.id, email=user.email, is_admin=user.is_admin)


@router.post("/signup", response_model=UserOut)
def signup(body: Credentials, request: Request, response: Response, db: Session = Depends(get_db)):
    login_limiter.check("signup:" + client_ip(request))
    email = body.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(409, "An account with this email already exists")
    user = User(
        email=email,
        password_hash=hash_password(body.password),
        is_admin=email in get_settings().admin_email_set,
    )
    user.profile = Profile()
    db.add(user)
    db.commit()
    set_session(response, user)
    return user_out(user)


@router.post("/login", response_model=UserOut)
def login(body: Credentials, response: Response, db: Session = Depends(get_db)):
    login_limiter.check("login:" + body.email.lower())
    user = db.scalar(select(User).where(User.email == body.email.lower()))
    if not user or not verify_password(user.password_hash, body.password):
        raise HTTPException(401, "Wrong email or password")
    set_session(response, user)
    return user_out(user)


@router.post("/logout")
def logout(response: Response):
    clear_session(response)
    return {"ok": True}


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(current_user)):
    return user_out(user)
