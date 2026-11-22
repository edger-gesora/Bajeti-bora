from app import create_app
from app.extensions import db
from app.models.product import Product
import random

app = create_app()

# Real Kenyan brands and items
brands = ["Jogoo", "Pembe", "Ajab", "Mumias", "Kabras", "Brookside", "Daima", "Tuzo", "Fresh Fri", "Elianto", "Mwea", "Ketepa", "Sunlight", "Colgate", "Omo", "Broadways", "Weetabix", "Blueband", "Vim"]
items = ["Maize Flour", "Sugar", "Milk", "Cooking Oil", "Rice", "Wheat Flour", "Salt", "Tea Leaves", "Soap", "Toothpaste", "Bread", "Beans", "Lentils", "Cooking Gas", "Soda", "Juice", "Omo", "Blueband"]
units = ["500g", "1kg", "2kg", "5kg", "1L", "3L", "500ml", "100ml"]
stores = ["Naivas", "Quickmart", "Carrefour", "Chandarana", "Cleanshelf", "Maathai Supermarket", "Khetias", "Magunas", "Sarit Centre", "Local Kiosk"]
towns = ["Nairobi", "Mombasa", "Nakuru", "Kisumu", "Eldoret", "Thika", "Nyeri", "Kakamega", "Kitui", "Meru"]

def seed_massive_data():
    with app.app_context():
        reporter_id = 1
        print("Generating 500 products... this might take a second.")

        products_to_add = []

        for _ in range(500):
            brand = random.choice(brands)
            item = random.choice(items)
            name = f"{brand} {item}"

            if "Soap" in item or "Vim" in item or "Omo" in item or "Toothpaste" in item:
                category = "Household"
            else:
                category = "food"

            new_product = Product(
                name=name,
                category=category,
                price=round(random.uniform(50, 3000), 2),
                previous_price=round(random.uniform(50, 3000), 2),
                store=random.choice(stores),
                town=random.choice(towns),
                unit=random.choice(units),
                is_essential=random.choice([True, False]),
                user_id=reporter_id
            )
            products_to_add.append(new_product)

        # Bulk save is way faster than adding one by one
        db.session.bulk_save_objects(products_to_add)
        db.session.commit()
        
        print("✅ Success! 500 products added to the database.")

if __name__ == "__main__":
    seed_massive_data()