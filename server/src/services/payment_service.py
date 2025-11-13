from __future__ import annotations

from typing import Dict
from uuid import uuid4

import razorpay

from config import settings
from src.services.order_service import OrderError, create_order, preview_order


class PaymentError(Exception):
    """Base Razorpay payment exception."""


class PaymentConfigurationError(PaymentError):
    """Raised when Razorpay credentials are missing or invalid."""


class PaymentVerificationError(PaymentError):
    """Raised when Razorpay signature verification fails."""


def _require_client() -> razorpay.Client:
    if not settings.RAZORPAY_KEY_ID or not settings.RAZORPAY_KEY_SECRET:
        raise PaymentConfigurationError("Razorpay API keys are not configured")

    client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
    client.set_app_details({"title": "Purivaa Ecommerce", "version": "1.0.0"})
    return client


def create_payment_order(user_id: str, payload: Dict[str, object]):
    preview = preview_order(user_id, payload)
    amount_rupees = preview["totalAmount"]
    amount_paise = int(round(amount_rupees * 100))

    if amount_paise <= 0:
        raise PaymentError("Invalid order amount")

    client = _require_client()
    receipt = payload.get("receipt") or f"purivaa_{uuid4().hex[:10]}"
    notes = payload.get("notes") or {}

    order = client.order.create(
        {
            "amount": amount_paise,
            "currency": "INR",
            "receipt": receipt,
            "payment_capture": 1,
            "notes": notes,
        }
    )

    return {
        "key": settings.RAZORPAY_KEY_ID,
        "razorpayOrderId": order["id"],
        "amount": order["amount"],
        "currency": order["currency"],
        "amountDue": order.get("amount_due"),
        "receipt": receipt,
        "order": preview,
    }


def verify_and_create_order(user_id: str, payload: Dict[str, object]):
    required_fields = ["razorpayOrderId", "razorpayPaymentId", "razorpaySignature"]
    missing = [field for field in required_fields if not payload.get(field)]
    if missing:
        raise PaymentError(f"Missing payment fields: {', '.join(missing)}")

    preview = preview_order(user_id, payload)
    expected_amount = int(round(preview["totalAmount"] * 100))
    provided_amount = payload.get("amount")
    if provided_amount is not None and int(provided_amount) != expected_amount:
        raise PaymentError("Payment amount mismatch")

    client = _require_client()
    try:
        client.utility.verify_payment_signature(
            {
                "razorpay_order_id": payload["razorpayOrderId"],
                "razorpay_payment_id": payload["razorpayPaymentId"],
                "razorpay_signature": payload["razorpaySignature"],
            }
        )
    except razorpay.errors.SignatureVerificationError as exc:
        raise PaymentVerificationError("Invalid payment signature") from exc

    order_payload = {
        "items": payload.get("items", []),
        "shippingAddressId": payload.get("shippingAddressId"),
        "shippingFee": payload.get("shippingFee", 0),
        "paymentMethod": payload.get("paymentMethod", "razorpay"),
        "payment": {
            "gateway": "razorpay",
            "status": "paid",
            "orderId": payload["razorpayOrderId"],
            "paymentId": payload["razorpayPaymentId"],
            "signature": payload["razorpaySignature"],
            "amount": provided_amount or expected_amount,
            "receipt": payload.get("receipt"),
        },
    }

    try:
        return create_order(user_id, order_payload)
    except OrderError as exc:
        raise PaymentError(str(exc)) from exc




