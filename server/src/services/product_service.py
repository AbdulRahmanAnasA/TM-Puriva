from datetime import datetime
from typing import Dict, List, Optional, Tuple, Union

from bson import ObjectId
from pymongo import ReturnDocument

from src.db import get_collection
from src.utils.serializers import serialize_product, serialize_products

products_collection = get_collection("products")


def list_products(query_params: Dict[str, str]) -> Dict[str, object]:
    filters: Dict[str, object] = {}
    search = query_params.get("search")
    if search:
        filters["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
            {"category": {"$regex": search, "$options": "i"}},
        ]

    category = query_params.get("category")
    if category:
        filters["category"] = category

    price_filters: Dict[str, float] = {}
    min_price = _as_float(query_params.get("minPrice"))
    max_price = _as_float(query_params.get("maxPrice"))
    if min_price is not None:
        price_filters["$gte"] = min_price
    if max_price is not None:
        price_filters["$lte"] = max_price
    if price_filters:
        filters["price"] = price_filters

    page = _clamp_int(query_params.get("page"), default=1, minimum=1)
    page_size = _clamp_int(query_params.get("pageSize"), default=12, minimum=1, maximum=100)

    sort = query_params.get("sort")
    sort_clause: Optional[Tuple[str, int]] = None
    if sort == "price_asc":
        sort_clause = ("price", 1)
    elif sort == "price_desc":
        sort_clause = ("price", -1)
    elif sort == "newest":
        sort_clause = ("createdAt", -1)

    total = products_collection.count_documents(filters)
    cursor = products_collection.find(filters)
    if sort_clause:
        cursor = cursor.sort([sort_clause])

    items = list(cursor.skip((page - 1) * page_size).limit(page_size))
    return {
        "data": serialize_products(items),
        "total": total,
        "page": page,
        "pageSize": page_size,
    }


def get_product(product_id: str):
    product = products_collection.find_one({"_id": ObjectId(product_id)})
    if not product:
        raise ValueError("Product not found")
    return serialize_product(product)


def create_product(payload: Dict[str, object]):
    required_fields = ["title", "description", "price", "category", "stock", "image"]
    missing_fields = [field for field in required_fields if payload.get(field) in (None, "")]
    if missing_fields:
        raise ValueError(f"Missing required fields: {', '.join(missing_fields)}")

    price = _as_float(payload.get("price"))
    stock = _clamp_int(payload.get("stock"), default=None, minimum=0)
    if price is None or price < 0:
        raise ValueError("Invalid price")
    if stock is None:
        raise ValueError("Invalid stock")

    product_doc = {
        "title": payload.get("title"),
        "description": payload.get("description"),
        "price": price,
        "category": payload.get("category"),
        "stock": stock,
        "image": payload.get("image"),
        "createdAt": datetime.utcnow().isoformat(),
        "updatedAt": datetime.utcnow().isoformat(),
    }
    result = products_collection.insert_one(product_doc)
    product_doc["_id"] = result.inserted_id
    return serialize_product(product_doc)


def update_product(product_id: str, payload: Dict[str, object]):
    updates: Dict[str, object] = {}
    for field in ["title", "description", "category", "image"]:
        if field in payload and payload[field] is not None:
            updates[field] = payload[field]
    if "price" in payload and payload["price"] is not None:
        price = _as_float(payload["price"])
        if price is None or price < 0:
            raise ValueError("Invalid price")
        updates["price"] = price
    if "stock" in payload and payload["stock"] is not None:
        stock = _clamp_int(payload["stock"], default=None, minimum=0)
        if stock is None:
            raise ValueError("Invalid stock")
        updates["stock"] = stock

    if not updates:
        return get_product(product_id)

    updates["updatedAt"] = datetime.utcnow().isoformat()
    updated = products_collection.find_one_and_update(
        {"_id": ObjectId(product_id)},
        {"$set": updates},
        return_document=ReturnDocument.AFTER,
    )
    if not updated:
        raise ValueError("Product not found")
    return serialize_product(updated)


def delete_product(product_id: str):
    result = products_collection.delete_one({"_id": ObjectId(product_id)})
    if result.deleted_count == 0:
        raise ValueError("Product not found")
    return True


def _as_float(value: Optional[Union[str, int, float]]) -> Optional[float]:
    if value is None or value == "":
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def _clamp_int(
    value: Optional[Union[str, int, float]],
    *,
    default: Optional[int] = 0,
    minimum: Optional[int] = None,
    maximum: Optional[int] = None,
) -> Optional[int]:
    if value in (None, ""):
        return default
    try:
        result = int(float(value))
    except (TypeError, ValueError):
        return default

    if minimum is not None and result < minimum:
        result = minimum
    if maximum is not None and result > maximum:
        result = maximum
    return result
