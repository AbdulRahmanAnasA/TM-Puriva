from datetime import datetime
from typing import Dict, List

from bson import ObjectId
from bson.errors import InvalidId
from pymongo import ReturnDocument

from src.db import get_collection
from src.services.user_service import _get_user_document
from src.utils.serializers import serialize_address, serialize_order, serialize_orders

orders_collection = get_collection("orders")
products_collection = get_collection("products")


class OrderError(Exception):
    pass


def _parse_quantity(value) -> int:
    try:
        quantity = int(float(value))
    except (TypeError, ValueError):
        raise OrderError("Invalid quantity")
    if quantity <= 0:
        raise OrderError("Invalid quantity")
    return quantity


def _parse_shipping_fee(value) -> float:
    if value in (None, "", False):
        return 0.0
    try:
        fee = float(value)
    except (TypeError, ValueError):
        raise OrderError("Invalid shipping fee")
    if fee < 0:
        raise OrderError("Invalid shipping fee")
    return round(fee, 2)


def _build_order_context(user_id: str, payload: Dict[str, object]):
    user = _get_user_document(user_id)
    items: List[Dict[str, object]] = payload.get("items") or []
    if not isinstance(items, list) or not items:
        raise OrderError("No items provided")

    shipping_address_id = payload.get("shippingAddressId")
    address_doc = next(
        (
            addr
            for addr in user.get("addresses", [])
            if str(addr.get("_id")) == str(shipping_address_id)
        ),
        None,
    )
    if not address_doc:
        raise OrderError("Invalid shipping address")
    shipping_address = dict(address_doc)

    order_items_db: List[Dict[str, object]] = []
    order_items_preview: List[Dict[str, object]] = []
    stock_updates: List[Dict[str, object]] = []
    items_total = 0.0

    for item in items:
        if not isinstance(item, dict):
            raise OrderError("Invalid item payload")

        product_id = item.get("productId")
        if not product_id:
            raise OrderError("Product ID is required")
        try:
            product_obj_id = ObjectId(product_id)
        except (InvalidId, TypeError) as exc:
            raise OrderError("Invalid product ID") from exc

        quantity = _parse_quantity(item.get("quantity", 1))

        product = products_collection.find_one({"_id": product_obj_id})
        if not product:
            raise OrderError("Product not found")

        available_stock = int(product.get("stock", 0))
        if available_stock < quantity:
            raise OrderError(f"Insufficient stock for {product['title']}")

        price = float(product.get("price", 0))

        order_items_db.append(
            {
                "productId": product_obj_id,
                "title": product["title"],
                "price": price,
                "quantity": quantity,
            }
        )
        order_items_preview.append(
            {
                "productId": str(product_obj_id),
                "title": product["title"],
                "price": price,
                "quantity": quantity,
            }
        )
        stock_updates.append({"_id": product["_id"], "quantity": quantity})
        items_total += price * quantity

    shipping_fee = _parse_shipping_fee(payload.get("shippingFee", 0))
    total_amount = round(items_total + shipping_fee, 2)

    return {
        "shipping_address": shipping_address,
        "order_items_db": order_items_db,
        "order_items_preview": order_items_preview,
        "items_total": round(items_total, 2),
        "shipping_fee": shipping_fee,
        "total_amount": total_amount,
        "stock_updates": stock_updates,
    }


def _normalize_payment(payment_payload: Dict[str, object] | None, payment_method: str | None) -> Dict[str, object]:
    payment_payload = payment_payload or {}
    gateway_raw = payment_payload.get("gateway") or payment_method or "razorpay"
    gateway = str(gateway_raw).lower()
    status_raw = payment_payload.get("status")
    default_status = "paid" if gateway in {"cod", "cash_on_delivery"} else "pending"
    status = str(status_raw or default_status).lower()

    normalized: Dict[str, object] = {
        "gateway": gateway,
        "status": status,
    }

    order_id = payment_payload.get("orderId") or payment_payload.get("razorpayOrderId")
    payment_id = payment_payload.get("paymentId") or payment_payload.get("razorpayPaymentId")
    signature = payment_payload.get("signature") or payment_payload.get("razorpaySignature")
    receipt = payment_payload.get("receipt")
    amount = payment_payload.get("amount")

    if order_id:
        normalized["orderId"] = order_id
    if payment_id:
        normalized["paymentId"] = payment_id
    if signature:
        normalized["signature"] = signature
    if receipt:
        normalized["receipt"] = receipt
    if amount is not None:
        normalized["amount"] = amount

    notes = payment_payload.get("notes")
    if notes:
        normalized["notes"] = notes

    return normalized


def preview_order(user_id: str, payload: Dict[str, object]):
    context = _build_order_context(user_id, payload)
    return {
        "items": context["order_items_preview"],
        "itemsTotal": context["items_total"],
        "shippingFee": context["shipping_fee"],
        "totalAmount": context["total_amount"],
        "shippingAddress": serialize_address(context["shipping_address"]),
    }


def create_order(user_id: str, payload: Dict[str, object]):
    context = _build_order_context(user_id, payload)

    for update in context["stock_updates"]:
        products_collection.update_one(
            {"_id": update["_id"]},
            {"$inc": {"stock": -int(update["quantity"])}},
        )

    payment_doc = _normalize_payment(payload.get("payment"), payload.get("paymentMethod"))
    payment_status = payment_doc.get("status", "pending")
    order_status = payload.get("status") or ("processing" if payment_status in {"paid", "captured"} else "pending")

    now_iso = datetime.utcnow().isoformat()
    order_doc = {
        "userId": ObjectId(user_id),
        "items": context["order_items_db"],
        "itemsTotal": context["items_total"],
        "shippingFee": context["shipping_fee"],
        "totalAmount": context["total_amount"],
        "status": order_status,
        "shippingAddress": context["shipping_address"],
        "paymentMethod": payload.get("paymentMethod", payment_doc.get("gateway", "razorpay")),
        "payment": payment_doc,
        "createdAt": now_iso,
        "updatedAt": now_iso,
    }

    result = orders_collection.insert_one(order_doc)
    order_doc["_id"] = result.inserted_id
    return serialize_order(order_doc)


def get_orders_for_user(user_id: str):
    orders = list(orders_collection.find({"userId": ObjectId(user_id)}).sort("createdAt", -1))
    return serialize_orders(orders)


def get_all_orders():
    orders = list(orders_collection.find().sort("createdAt", -1))
    return serialize_orders(orders)


def update_order_status(order_id: str, status: str):
    if status not in {"pending", "processing", "completed", "cancelled", "shipped", "delivered"}:
        raise OrderError("Invalid status")

    updated = orders_collection.find_one_and_update(
        {"_id": ObjectId(order_id)},
        {"$set": {"status": status, "updatedAt": datetime.utcnow().isoformat()}},
        return_document=ReturnDocument.AFTER,
    )
    if not updated:
        raise OrderError("Order not found")
    return serialize_order(updated)
