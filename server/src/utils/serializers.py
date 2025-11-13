from typing import Any, Dict, List, Optional

from bson import ObjectId


def to_str_id(value: Any) -> Any:
    if isinstance(value, ObjectId):
        return str(value)
    return value


def serialize_address(address: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "_id": to_str_id(address.get("_id")),
        "street": address.get("street", ""),
        "city": address.get("city", ""),
        "state": address.get("state", ""),
        "postalCode": address.get("postalCode", ""),
        "country": address.get("country", ""),
        "phone": address.get("phone", ""),
        "isDefault": address.get("isDefault", False),
    }


def serialize_user(doc: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    if not doc:
        return None
    return {
        "_id": to_str_id(doc.get("_id")),
        "name": doc.get("name"),
        "email": doc.get("email"),
        "role": doc.get("role", "user"),
        "addresses": [serialize_address(address) for address in doc.get("addresses", [])],
        "createdAt": doc.get("createdAt"),
        "updatedAt": doc.get("updatedAt"),
    }


def serialize_product(doc: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    if not doc:
        return None
    return {
        "_id": to_str_id(doc.get("_id")),
        "title": doc.get("title"),
        "description": doc.get("description"),
        "price": doc.get("price"),
        "category": doc.get("category"),
        "stock": doc.get("stock"),
        "image": doc.get("image"),
        "createdAt": doc.get("createdAt"),
        "updatedAt": doc.get("updatedAt"),
    }


def serialize_order(doc: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    if not doc:
        return None
    return {
        "_id": to_str_id(doc.get("_id")),
        "userId": to_str_id(doc.get("userId")),
        "items": [
            {
                "productId": to_str_id(item.get("productId")),
                "title": item.get("title"),
                "price": item.get("price"),
                "quantity": item.get("quantity"),
            }
            for item in doc.get("items", [])
        ],
        "itemsTotal": doc.get("itemsTotal", doc.get("totalAmount")),
        "shippingFee": doc.get("shippingFee", 0),
        "totalAmount": doc.get("totalAmount"),
        "status": doc.get("status"),
        "shippingAddress": serialize_address(doc.get("shippingAddress", {})),
        "paymentMethod": doc.get("paymentMethod"),
        "payment": serialize_payment(doc.get("payment")),
        "createdAt": doc.get("createdAt"),
        "updatedAt": doc.get("updatedAt"),
    }


def serialize_products(docs: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    return [serialize_product(doc) for doc in docs]


def serialize_users(docs: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    return [serialize_user(doc) for doc in docs if doc]


def serialize_orders(docs: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    return [serialize_order(doc) for doc in docs if doc]


def serialize_payment(payment: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    if not payment:
        return None
    return {
        "gateway": payment.get("gateway"),
        "status": payment.get("status"),
        "orderId": payment.get("orderId"),
        "paymentId": payment.get("paymentId"),
        "signature": payment.get("signature"),
        "receipt": payment.get("receipt"),
        "amount": payment.get("amount"),
        "notes": payment.get("notes"),
    }
