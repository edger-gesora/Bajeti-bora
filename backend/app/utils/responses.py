from flask import jsonify

def success_response(data, status_code=200):
    return jsonify(data), status_code

def paginated_response(items, page, per_page, total):
    return jsonify ({
        "items": items,
        "page": page,
        "per_page": per_page,
        "total": total
    }), 200

def error_response(message, status_code=400, details=None):
    response = {"error": message}
    if details:
        response["details"] = details
    return jsonify(response), status_code