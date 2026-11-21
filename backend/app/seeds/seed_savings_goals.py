from flask_jwt_extended import create_access_token

from app import create_app
from app.extensions import db, bcrypt
from app.models.user import User
from app.models.savings_goal import SavingsGoal

DEMO_EMAIL = "demo@bajetibora.test"
DEMO_PASSWORD = "demo1234"

GOALS = [
    {"name": "Emergency fund", "target_amount": 30000, "current_amount": 2500, "daily_amount": 50},
    {"name": "School fees buffer", "target_amount": 15000, "current_amount": 15000, "daily_amount": None},
    {"name": "Rent cushion", "target_amount": 20000, "current_amount": 0, "daily_amount": 100},
]


def seed():
    user = User.query.filter_by(email=DEMO_EMAIL).first()
    if not user:
        user = User(
            name="Demo User",
            email=DEMO_EMAIL,
            password_hash=bcrypt.generate_password_hash(DEMO_PASSWORD).decode("utf-8"),
        )
        db.session.add(user)
        db.session.commit()
        print(f"Created demo user {DEMO_EMAIL}")

    for item in GOALS:
        exists = SavingsGoal.query.filter_by(user_id=user.id, name=item["name"]).first()
        if exists:
            print(f"Skipped (already there): {item['name']}")
            continue
        db.session.add(SavingsGoal(user_id=user.id, **item))
        print(f"Added goal: {item['name']}")
    db.session.commit()

    token = create_access_token(identity=str(user.id))
    print()
    print("Postman header (valid for 1 hour, dev only):")
    print(f"Authorization: Bearer {token}")


if __name__ == "__main__":
    app = create_app()
    with app.app_context():
        seed()
