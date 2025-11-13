from datetime import datetime, timedelta
from functools import wraps
from typing import Any, Callable, Dict, Optional

import jwt
from flask import Request, current_app, g, request

from config import settings


def create_access_token(payload: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    expire = datetime.utcnow() + (expires_delta or settings.JWT_EXPIRES_IN)
    to_encode = {**payload, "exp": expire}
    return jwt.encode(to_encode, settings.JWT_SECRET, algorithm="HS256")


def decode_access_token(token: str) -> Dict[str, Any]:
    return jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])


def _extract_token(req: Request) -> Optional[str]:
    auth_header = req.headers.get("Authorization")
    if not auth_header:
        return None
    parts = auth_header.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        return None
    return parts[1]


def token_required(admin_only: bool = False) -> Callable:
    def decorator(fn: Callable) -> Callable:
        @wraps(fn)
        def wrapper(*args, **kwargs):
            token = _extract_token(request)
            if not token:
                return {"message": "Authorization token missing"}, 401
            try:
                payload = decode_access_token(token)
            except jwt.ExpiredSignatureError:
                return {"message": "Token expired"}, 401
            except jwt.InvalidTokenError:
                return {"message": "Invalid token"}, 401

            g.user = payload
            if admin_only and payload.get("role") != "admin":
                return {"message": "Admin privileges required"}, 403

            return fn(*args, **kwargs)

        return wrapper

    return decorator


def current_user() -> Optional[Dict[str, Any]]:
    return getattr(g, "user", None)
