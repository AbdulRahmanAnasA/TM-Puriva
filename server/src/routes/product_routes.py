from flask import Blueprint, request

from src.services.product_service import create_product, delete_product, get_product, list_products, update_product
from src.utils.jwt_manager import token_required

product_bp = Blueprint("products", __name__, url_prefix="/api/products")


@product_bp.route("", methods=["GET"], strict_slashes=False)
def get_products_route():
    products = list_products(request.args)
    return products, 200


@product_bp.get("/<product_id>")
def get_product_route(product_id: str):
    try:
        product = get_product(product_id)
        return product, 200
    except ValueError as exc:
        return {"message": str(exc)}, 404


@product_bp.route("", methods=["POST"], strict_slashes=False)
@token_required(admin_only=True)
def create_product_route():
    data = request.get_json() or {}
    try:
        product = create_product(data)
        return product, 201
    except ValueError as exc:
        return {"message": str(exc)}, 400


@product_bp.put("/<product_id>")
@token_required(admin_only=True)
def update_product_route(product_id: str):
    data = request.get_json() or {}
    try:
        product = update_product(product_id, data)
        return product, 200
    except ValueError as exc:
        return {"message": str(exc)}, 404


@product_bp.delete("/<product_id>")
@token_required(admin_only=True)
def delete_product_route(product_id: str):
    try:
        delete_product(product_id)
        return {"message": "Product deleted"}, 200
    except ValueError as exc:
        return {"message": str(exc)}, 404
