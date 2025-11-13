from flask import Blueprint, request

from src.services.auth_service import authenticate_user, register_user

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.post("/register")
def register():
    data = request.get_json() or {}
    required_fields = {"name", "email", "password"}
    if not required_fields.issubset(data):
        return {"message": "Missing required fields"}, 400

    try:
        result = register_user(data)
        return result, 201
    except ValueError as exc:
        return {"message": str(exc)}, 400


@auth_bp.post("/login")
def login():
    data = request.get_json() or {}
    if not data.get("email") or not data.get("password"):
        return {"message": "Email and password are required"}, 400

    try:
        result = authenticate_user(data["email"], data["password"])
        return result, 200
    except ValueError as exc:
        return {"message": str(exc)}, 401
