from flask import Flask

from .auth_routes import auth_bp
from .order_routes import order_bp
from .payment_routes import payment_bp
from .product_routes import product_bp
from .user_routes import user_bp


def register_routes(app: Flask):
    app.register_blueprint(auth_bp)
    app.register_blueprint(user_bp)
    app.register_blueprint(product_bp)
    app.register_blueprint(order_bp)
    app.register_blueprint(payment_bp)
