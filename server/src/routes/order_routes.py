from flask import Blueprint, request

from src.services.order_service import (
    OrderError,
    create_order,
    get_all_orders,
    get_orders_for_user,
    update_order_status,
)
from src.utils.jwt_manager import current_user, token_required

order_bp = Blueprint("orders", __name__, url_prefix="/api/orders")


@order_bp.post("")
@token_required()
def create_order_route():
    user = current_user()
    data = request.get_json() or {}
    try:
        order = create_order(user["user_id"], data)
        return order, 201
    except OrderError as exc:
        return {"message": str(exc)}, 400


@order_bp.get("/me")
@token_required()
def get_user_orders_route():
    user = current_user()
    orders = get_orders_for_user(user["user_id"])
    return orders, 200


@order_bp.get("")
@token_required(admin_only=True)
def get_all_orders_route():
    orders = get_all_orders()
    return orders, 200


@order_bp.patch("/<order_id>")
@token_required(admin_only=True)
def update_order_status_route(order_id: str):
    data = request.get_json() or {}
    try:
        order = update_order_status(order_id, data.get("status", "pending"))
        return order, 200
    except OrderError as exc:
        return {"message": str(exc)}, 400
