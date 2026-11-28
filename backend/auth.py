import jwt
import datetime
from functools import wraps
from flask import request, jsonify

SECRET_KEY = "cropwise-super-secret-key-agritech-2026"

def generate_token(user_id, username, role, full_name):
    payload = {
        "user_id": user_id,
        "username": username,
        "role": role,
        "full_name": full_name,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=7)
    }
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")

def decode_token(token):
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        auth_header = request.headers.get("Authorization")
        if auth_header:
            parts = auth_header.split(" ")
            if len(parts) == 2 and parts[0] == "Bearer":
                token = parts[1]
        
        if not token:
            return jsonify({"error": "Authentication token is missing"}), 401

        current_user = decode_token(token)
        if not current_user:
            return jsonify({"error": "Token is invalid or expired"}), 401

        return f(current_user, *args, **kwargs)
    return decorated

def admin_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        auth_header = request.headers.get("Authorization")
        if auth_header:
            parts = auth_header.split(" ")
            if len(parts) == 2 and parts[0] == "Bearer":
                token = parts[1]

        if not token:
            return jsonify({"error": "Authentication token is missing"}), 401

        current_user = decode_token(token)
        if not current_user or current_user.get("role") != "admin":
            return jsonify({"error": "Administrator privileges required"}), 403

        return f(current_user, *args, **kwargs)
    return decorated
