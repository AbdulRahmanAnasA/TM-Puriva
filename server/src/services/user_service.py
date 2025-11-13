from datetime import datetime
from typing import Dict, List

from bson import ObjectId
from pymongo import ReturnDocument

from src.db import get_collection
from src.utils.serializers import serialize_user, serialize_users

users_collection = get_collection("users")


class UserNotFoundError(Exception):
    pass


def _get_user_document(user_id: str):
    user = users_collection.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise UserNotFoundError("User not found")
    return user


def update_profile(user_id: str, payload: Dict[str, str]):
    user = _get_user_document(user_id)
    updates: Dict[str, str] = {}

    if "name" in payload and payload["name"]:
        updates["name"] = payload["name"]
    if "email" in payload and payload["email"]:
        existing = users_collection.find_one({"email": payload["email"].lower(), "_id": {"$ne": user["_id"]}})
        if existing:
            raise ValueError("Email already in use")
        updates["email"] = payload["email"].lower()

    if not updates:
        return serialize_user(user)

    updates["updatedAt"] = datetime.utcnow().isoformat()
    users_collection.update_one({"_id": user["_id"]}, {"$set": updates})
    user.update(updates)
    return serialize_user(user)


def _normalize_address(address: Dict[str, str], existing_id: ObjectId | None = None):
    address_doc = {
        "_id": existing_id or ObjectId(),
        "street": address.get("street", ""),
        "city": address.get("city", ""),
        "state": address.get("state", ""),
        "postalCode": address.get("postalCode", ""),
        "country": address.get("country", ""),
        "phone": address.get("phone", ""),
        "isDefault": address.get("isDefault", False),
    }
    return address_doc


def add_address(user_id: str, address: Dict[str, str]):
    user = _get_user_document(user_id)
    address_doc = _normalize_address(address)

    is_first_address = not user.get("addresses")
    if is_first_address or address_doc.get("isDefault"):
        # ensure only one default
        if user.get("addresses"):
            users_collection.update_one(
                {"_id": user["_id"]},
                {"$set": {"addresses.$[].isDefault": False}},
            )
        address_doc["isDefault"] = True

    users_collection.update_one(
        {"_id": user["_id"]},
        {"$push": {"addresses": address_doc}, "$set": {"updatedAt": datetime.utcnow().isoformat()}}
    )
    user = _get_user_document(user_id)
    return serialize_user(user)


def update_address(user_id: str, address_id: str, payload: Dict[str, str]):
    user = _get_user_document(user_id)
    address_obj_id = ObjectId(address_id)
    address_doc = _normalize_address(payload, existing_id=address_obj_id)

    if payload.get("isDefault"):
        if user.get("addresses"):
            users_collection.update_one({"_id": user["_id"]}, {"$set": {"addresses.$[].isDefault": False}})
        address_doc["isDefault"] = True

    updated = users_collection.find_one_and_update(
        {"_id": user["_id"], "addresses._id": address_obj_id},
        {
            "$set": {
                "addresses.$": address_doc,
                "updatedAt": datetime.utcnow().isoformat()
            }
        },
        return_document=ReturnDocument.AFTER,
    )

    if not updated:
        raise ValueError("Address not found")
    return serialize_user(updated)


def delete_address(user_id: str, address_id: str):
    user = _get_user_document(user_id)
    address_obj_id = ObjectId(address_id)
    users_collection.update_one(
        {"_id": user["_id"]},
        {
            "$pull": {"addresses": {"_id": address_obj_id}},
            "$set": {"updatedAt": datetime.utcnow().isoformat()}
        }
    )
    updated_user = _get_user_document(user_id)
    if updated_user.get("addresses"):
        if not any(address.get("isDefault") for address in updated_user["addresses"]):
            updated_address = updated_user["addresses"][0]
            users_collection.update_one(
                {"_id": user["_id"], "addresses._id": updated_address["_id"]},
                {"$set": {"addresses.$.isDefault": True}}
            )
            updated_user = _get_user_document(user_id)
    return serialize_user(updated_user)


def list_users() -> List[Dict[str, object]]:
    users = list(users_collection.find())
    for user in users:
        user.pop("password", None)
    return serialize_users(users)


def update_user_role(user_id: str, role: str):
    if role not in {"user", "admin"}:
        raise ValueError("Invalid role")
    result = users_collection.find_one_and_update(
        {"_id": ObjectId(user_id)},
        {"$set": {"role": role, "updatedAt": datetime.utcnow().isoformat()}},
        return_document=ReturnDocument.AFTER,
    )
    if not result:
        raise UserNotFoundError("User not found")
    return serialize_user(result)
