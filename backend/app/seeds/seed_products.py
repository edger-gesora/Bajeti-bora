from app.extensions import db
from app.models.user import User
from app.models.product import Product


SAMPLE_PRODUCTS = [
    {
        "name": "Maize Flour (Unga - Soko)",
        "unit": "2kg",
        "category": "Food",
        "price": 165,
        "previous_price": 185,
        "store": "Naivas",
        "town": "Nairobi",
        "is_essential": True,
    },
    {
        "name": "Rice (Pishori)",
        "unit": "2kg",
        "category": "Food",
        "price": 210,
        "previous_price": 225,
        "store": "Naivas",
        "town": "Nairobi",
        "is_essential": True,
    },
    {
        "name": "Cooking Oil (Fresh Fri)",
        "unit": "1L",
        "category": "Food",
        "price": 320,
        "previous_price": 350,
        "store": "Quickmart",
        "town": "Nairobi",
        "is_essential": True,
    },
    {
        "name": "Sugar (Kabras)",
        "unit": "2kg",
        "category": "Food",
        "price": 295,
        "previous_price": 320,
        "store": "Carrefour",
        "town": "Nairobi",
        "is_essential": True,
    },
    {
        "name": "Fresh Milk (Brookside)",
        "unit": "500ml",
        "category": "Drinks",
        "price": 65,
        "previous_price": 70,
        "store": "Quickmart",
        "town": "Nairobi",
        "is_essential": True,
    },
    {
        "name": "Laundry Bar Soap (Menengai)",
        "unit": "1kg",
        "category": "Household",
        "price": 180,
        "previous_price": 200,
        "store": "Naivas",
        "town": "Nakuru",
        "is_essential": True,
    },
    {
        "name": "Bathing Soap (Geisha)",
        "unit": "225g",
        "category": "Personal Care",
        "price": 95,
        "previous_price": 110,
        "store": "Quickmart",
        "town": "Mombasa",
        "is_essential": True,
    },
    {
        "name": "6kg Gas Cylinder Refill (ProGas)",
        "unit": "6kg",
        "category": "Energy & Utilities",
        "price": 1150,
        "previous_price": 1250,
        "store": "TotalEnergies",
        "town": "Nairobi",
        "is_essential": True,
    },
]


def seed_products():
    """Seed crowd-sourced staple Kenyan products if none exist yet."""
    if Product.query.first():
        print("Products already seeded. Skipping.")
        return

    reporter = User.query.first()
    if not reporter:
        reporter = User(
            name="Edger Gesora",
            email="edger@bajetibora.co.ke",
        )
        if hasattr(reporter, "set_password"):
            reporter.set_password("password123")
        else:
            reporter.password_hash = "seeded-placeholder-hash"
        db.session.add(reporter)
        db.session.flush()

    for item in SAMPLE_PRODUCTS:
        product = Product(user_id=reporter.id, **item)
        db.session.add(product)

    db.session.commit()
    print(f"Seeded {len(SAMPLE_PRODUCTS)} crowd-sourced products.")


if __name__ == "__main__":
    from app import create_app

    app = create_app()
    with app.app_context():
        seed_products()