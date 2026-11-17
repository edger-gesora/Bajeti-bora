def success(data, status=200, meta=None):
    body = {"data": data}
    if meta is not None:
        body["meta"] = meta
    return body, status


def error(code, message, status, details=None):
    err = {"code": code, "message": message}
    if details:
        err["details"] = details
        
        def error(code, message, status, details=None):
            err = {"code": code, "message": message}
            if details:
                err["details"] = details
            return {"error": err}, status