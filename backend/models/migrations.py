from flask_sqlalchemy import SQLAlchemy


def ensure_schema_migrations(db: SQLAlchemy) -> None:
    """Safely add new columns to existing SQLite tables if missing."""
    order_item_cols = [
        row[1]
        for row in db.session.execute(db.text("PRAGMA table_info(order_items)")).fetchall()
    ]
    if order_item_cols and "style_specs_json" not in order_item_cols:
        db.session.execute(db.text("ALTER TABLE order_items ADD COLUMN style_specs_json TEXT"))

    fabric_cols = [
        row[1]
        for row in db.session.execute(db.text("PRAGMA table_info(fabrics)")).fetchall()
    ]
    if fabric_cols:
        if "swatch_hex" not in fabric_cols:
            db.session.execute(
                db.text("ALTER TABLE fabrics ADD COLUMN swatch_hex VARCHAR(16) DEFAULT '#B5CBF9'")
            )
        if "weave_pattern" not in fabric_cols:
            db.session.execute(
                db.text("ALTER TABLE fabrics ADD COLUMN weave_pattern VARCHAR(32) DEFAULT 'Plain'")
            )
        if "image_url" not in fabric_cols:
            db.session.execute(db.text("ALTER TABLE fabrics ADD COLUMN image_url TEXT"))

    db.session.commit()
