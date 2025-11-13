from flask import Flask
from flask_cors import CORS

from config import settings
from src.routes import register_routes


def create_app() -> Flask:
    app = Flask(__name__)
    app.config["JSON_SORT_KEYS"] = False

    # ✅ Enable CORS for frontend URLs (supports multiple origins)
    cors_origins = settings.CLIENT_ORIGINS
    CORS(
        app,
        resources={r"/api/*": {"origins": cors_origins}},
        supports_credentials=True,
        methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "Authorization"],
    )

    # ✅ Register blueprints
    register_routes(app)

    # ✅ Health check
    @app.get("/api/health")
    def health_check():
        return {"status": "ok"}, 200

    # ✅ Common error handlers
    @app.errorhandler(404)
    def not_found(_error):
        return {"message": "Resource not found"}, 404

    @app.errorhandler(500)
    def server_error(_error):
        return {"message": "Internal server error"}, 500

    return app


# ✅ Create app instance (Flask CLI expects this)
app = create_app()

# ✅ Protect against double-run (Windows reloader bug)
if __name__ == "__main__":
    # Run without reloader (prevents Windows socket crash)
    app.run(
        host="0.0.0.0",
        port=5000,
        debug=True,
        use_reloader=False  # 🚀 this line is the key
    )
