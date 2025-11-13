from flask import Blueprint, request

from src.services.auth_service import find_user_by_id
from src.services.user_service import (
    UserNotFoundError,
    add_address,
    delete_address,
    list_users,
    update_address,
    update_profile,
    update_user_role,
)
from src.utils.jwt_manager import current_user, token_required

user_bp = Blueprint("users", __name__, url_prefix="/api/users")


@user_bp.get("/me")
@token_required()
def get_profile():
    user = current_user()
    profile = find_user_by_id(user["user_id"])
    return profile, 200


@user_bp.put("/me")
@token_required()
def update_profile_route():
    user = current_user()
    data = request.get_json() or {}
    try:
        profile = update_profile(user["user_id"], data)
        return profile, 200
    except ValueError as exc:
        return {"message": str(exc)}, 400


@user_bp.post("/addresses")
@token_required()
def add_address_route():
    user = current_user()
    data = request.get_json() or {}
    try:
        profile = add_address(user["user_id"], data)
        return profile, 201
    except (ValueError, UserNotFoundError) as exc:
        return {"message": str(exc)}, 400


@user_bp.put("/addresses/<address_id>")
@token_required()
def update_address_route(address_id: str):
    user = current_user()
    data = request.get_json() or {}
    try:
        profile = update_address(user["user_id"], address_id, data)
        return profile, 200
    except (ValueError, UserNotFoundError) as exc:
        return {"message": str(exc)}, 400


@user_bp.delete("/addresses/<address_id>")
@token_required()
def delete_address_route(address_id: str):
    user = current_user()
    try:
        profile = delete_address(user["user_id"], address_id)
        return profile, 200
    except (ValueError, UserNotFoundError) as exc:
        return {"message": str(exc)}, 400


@user_bp.get("")
@token_required(admin_only=True)
def list_users_route():
    users = list_users()
    return users, 200


@user_bp.patch("/<user_id>/role")
@token_required(admin_only=True)
def update_role_route(user_id: str):
    data = request.get_json() or {}
    try:
        updated = update_user_role(user_id, data.get("role", "user"))
        return updated, 200
    except (ValueError, UserNotFoundError) as exc:
        return {"message": str(exc)}, 400
