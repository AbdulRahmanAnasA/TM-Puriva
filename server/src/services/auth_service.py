from datetime import datetime
from typing import Dict, Optional

from bson import ObjectId
from werkzeug.security import check_password_hash, generate_password_hash

from src.db import get_collection
from src.utils.jwt_manager import create_access_token
from src.utils.serializers import serialize_user

users_collection = get_collection("users")


def register_user(data: Dict[str, str]) -> Dict[str, object]:
    existing = users_collection.find_one({"email": data["email"].lower()})
    if existing:
        raise ValueError("Email already registered")

    user_doc = {
        "name": data["name"],
        "email": data["email"].lower(),
        "password": generate_password_hash(data["password"]),
        "role": "user",
        "addresses": [],
        "createdAt": datetime.utcnow().isoformat(),
        "updatedAt": datetime.utcnow().isoformat(),
    }
    result = users_collection.insert_one(user_doc)
    user_doc["_id"] = result.inserted_id

    token = create_access_token({"user_id": str(result.inserted_id), "role": user_doc["role"]})
    return {"token": token, "user": serialize_user(user_doc)}


def authenticate_user(email: str, password: str) -> Dict[str, object]:
    user = users_collection.find_one({"email": email.lower()})
    if not user or not check_password_hash(user["password"], password):
        raise ValueError("Invalid credentials")

    token = create_access_token({"user_id": str(user["_id"]), "role": user.get("role", "user")})
    return {"token": token, "user": serialize_user(user)}


def find_user_by_id(user_id: str) -> Optional[Dict[str, object]]:
    user = users_collection.find_one({"_id": ObjectId(user_id)})
    return serialize_user(user)
