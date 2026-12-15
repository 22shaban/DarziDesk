from flask import Blueprint

from models import StoreProfile, db
from utils.response import get_json_data, log_activity


store_profile_blueprint = Blueprint("store_profile", __name__, url_prefix="/store-profile")


def _get_or_create_profile() -> StoreProfile:
    profile = StoreProfile.query.first()
    if not profile:
        profile = StoreProfile(shop_name="Royal Men's Tailor")
        db.session.add(profile)
        db.session.commit()
    return profile


@store_profile_blueprint.get("")
def get_store_profile():
    profile = _get_or_create_profile()
    return profile.to_dict(), 200


@store_profile_blueprint.put("")
def update_store_profile():
    profile = _get_or_create_profile()
    data = get_json_data()

    for field in ("shop_name", "owner_name", "phone", "email", "address", "logo_url"):
        if field in data:
            setattr(profile, field, data[field] or "")

    log_activity(f"Store profile updated ({profile.shop_name})", "settings")
    db.session.commit()
    return profile.to_dict(), 200
