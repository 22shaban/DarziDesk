"""HTTP route registration package."""

from flask import Flask

from routes.auth import auth_blueprint
from routes.customers import customers_blueprint
from routes.dashboard import dashboard_blueprint
from routes.employees import employees_blueprint
from routes.fabrics import fabrics_blueprint
from routes.health import health_blueprint
from routes.measurements import measurements_blueprint
from routes.orders import orders_blueprint
from routes.store_profile import store_profile_blueprint


def register_blueprints(app: Flask, api_prefix: str = "/api/v1") -> None:
    app.register_blueprint(health_blueprint)
    for bp in (
        auth_blueprint,
        store_profile_blueprint,
        customers_blueprint,
        measurements_blueprint,
        fabrics_blueprint,
        employees_blueprint,
        orders_blueprint,
        dashboard_blueprint,
    ):
        url_prefix = f"{api_prefix}{bp.url_prefix or ''}"
        app.register_blueprint(bp, url_prefix=url_prefix)
