from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.product import Product
from app.schemas.product import product_schema, products_schema
from app.utils.responses import success_response, paginated_response, error_response

products_bp = Blueprint("products", __name__)


def get_owned_product(product_id):
    """Return product only if it belongs to the currently authenticated reporter."""
    current_user_id = int(get_jwt_identity())
    return Product.query.filter_by(id=product_id, user_id=current_user_id).first()


@products_bp.route("/products", methods=["GET"])
@jwt_required()
def list_products():
    page = request.args.get("page", 1, type=int)
    per_page = min(request.args.get("per_page", 20, type=int), 100)

    # Crowd-sourced board: any logged-in user can view all submitted products
    query = Product.query

    category = request.args.get("category")
    if category:
        query = query.filter(Product.category.ilike(category))

    town = request.args.get("town")
    if town:
        query = query.filter(Product.town.ilike(town))

    q = request.args.get("q")
    if q:
        query = query.filter(Product.name.ilike(f"%{q}%"))

    essential = request.args.get("essential")
    if essential is not None:
        val = essential.strip().lower()
        if val in ("true", "1", "yes"):
            query = query.filter(Product.is_essential.is_(True))
        elif val in ("false", "0", "no"):
            query = query.filter(Product.is_essential.is_(False))

    pagination = query.order_by(Product.created_at.desc(), Product.id.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )

    return paginated_response(
        items=products_schema.dump(pagination.items),
        page=pagination.page,
        per_page=pagination.per_page,
        total=pagination.total,
    )


@products_bp.route("/products", methods=["POST"])
@jwt_required()
def create_product():
    json_data = request.get_json(silent=True)
    if not json_data:
        return error_response("No input data provided", 400)

    if "user_id" in json_data:
        return error_response(
            "Validation failed.",
            400,
            details={"user_id": ["Owner is set from JWT token and cannot be passed in body."]},
        )

    errors = product_schema.validate(json_data)
    if errors:
        return error_response("Validation failed.", 400, details=errors)

    data = product_schema.load(json_data)
    current_user_id = int(get_jwt_identity())

    new_product = Product(
        user_id=current_user_id,
        name=data["name"],
        unit=data.get("unit"),
        category=data["category"],
        price=data["price"],
        previous_price=data.get("previous_price"),
        store=data["store"],
        town=data.get("town", "Nairobi"),
        is_essential=data.get("is_essential", False),
    )

    db.session.add(new_product)
    db.session.commit()

    return success_response(product_schema.dump(new_product), 201)


@products_bp.route("/products/<int:product_id>", methods=["GET"])
@jwt_required()
def get_product(product_id):
    # Any logged-in user can read a single crowd-sourced product
    product = Product.query.get(product_id)
    if not product:
        return error_response("Product not found", 404)
    return success_response(product_schema.dump(product), 200)


@products_bp.route("/products/<int:product_id>", methods=["PUT"])
@jwt_required()
def update_product(product_id):
    # Only the original reporter can edit; returns 404 for other users
    product = get_owned_product(product_id)
    if not product:
        return error_response("Product not found", 404)

    json_data = request.get_json(silent=True)
    if not json_data:
        return error_response("No input data provided", 400)

    if "user_id" in json_data:
        return error_response(
            "Validation failed.",
            400,
            details={"user_id": ["Owner is set from JWT token and cannot be passed in body."]},
        )

    errors = product_schema.validate(json_data, partial=True)
    if errors:
        return error_response("Validation failed.", 400, details=errors)

    data = product_schema.load(json_data, partial=True)
    for field in ("name", "unit", "category", "price", "previous_price", "store", "town", "is_essential"):
        if field in data:
            setattr(product, field, data[field])

    db.session.commit()
    return success_response(product_schema.dump(product), 200)


@products_bp.route("/products/<int:product_id>", methods=["DELETE"])
@jwt_required()
def delete_product(product_id):
    # Only the original reporter can delete; returns 404 for other users
    product = get_owned_product(product_id)
    if not product:
        return error_response("Product not found", 404)

    db.session.delete(product)
    db.session.commit()
    return "", 204