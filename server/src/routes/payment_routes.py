from flask import Blueprint, request

from src.services.payment_service import (
    PaymentConfigurationError,
    PaymentError,
    PaymentVerificationError,
    create_payment_order,
    verify_and_create_order,
)
from src.utils.jwt_manager import current_user, token_required

payment_bp = Blueprint("payment", __name__, url_prefix="/api/payment")


@payment_bp.post("/create-order")
@token_required()
def create_payment_order_route():
    user = current_user()
    data = request.get_json() or {}
    try:
        result = create_payment_order(user["user_id"], data)
        return result, 201
    except PaymentConfigurationError as exc:
        return {"message": str(exc)}, 500
    except PaymentError as exc:
        return {"message": str(exc)}, 400


@payment_bp.post("/verify")
@token_required()
def verify_payment_route():
    user = current_user()
    data = request.get_json() or {}
    try:
        order = verify_and_create_order(user["user_id"], data)
        return order, 201
    except PaymentConfigurationError as exc:
        return {"message": str(exc)}, 500
    except PaymentVerificationError as exc:
        return {"message": str(exc)}, 400
    except PaymentError as exc:
        return {"message": str(exc)}, 400




