import os
import json
import sqlite3
import hashlib
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from models import get_db, init_db
from auth import generate_token, token_required, admin_required
from engine import evaluate_crop_suitability, analyze_soil_health, generate_irrigation_advice

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

def hash_pw(pw: str) -> str:
    return hashlib.sha256(pw.encode()).hexdigest()

# -------------------------------------------------------------
# AUTHENTICATION
# -------------------------------------------------------------
@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.json or {}
    username = (data.get("username") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    full_name = (data.get("full_name") or "").strip()
    phone = data.get("phone", "")
    state = data.get("state", "")
    district = data.get("district", "")
    role = data.get("role", "farmer")
    if role not in ["farmer", "admin"]:
        role = "farmer"

    if not username or not email or not password or not full_name:
        return jsonify({"error": "Username, email, password, and full name are required."}), 400

    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute("""
        INSERT INTO users (username, email, password_hash, role, full_name, phone, state, district)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (username, email, hash_pw(password), role, full_name, phone, state, district))
        user_id = cursor.lastrowid
        conn.commit()
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({"error": "Username or email already exists."}), 409

    token = generate_token(user_id, username, role, full_name)
    conn.close()
    return jsonify({
        "message": "Registration successful",
        "token": token,
        "user": {
            "id": user_id,
            "username": username,
            "email": email,
            "role": role,
            "full_name": full_name
        }
    }), 201

@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.json or {}
    username = (data.get("username") or "").strip()
    password = data.get("password") or ""

    if not username or not password:
        return jsonify({"error": "Username/email and password required"}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT * FROM users WHERE username = ? OR email = ?
    """, (username, username.lower()))
    user = cursor.fetchone()
    conn.close()

    if not user or user["password_hash"] != hash_pw(password):
        return jsonify({"error": "Invalid username/email or password"}), 401

    token = generate_token(user["id"], user["username"], user["role"], user["full_name"])
    return jsonify({
        "message": "Login successful",
        "token": token,
        "user": {
            "id": user["id"],
            "username": user["username"],
            "email": user["email"],
            "role": user["role"],
            "full_name": user["full_name"],
            "phone": user["phone"],
            "state": user["state"],
            "district": user["district"]
        }
    })

@app.route("/api/auth/me", methods=["GET"])
@token_required
def get_current_user(current_user):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT id, username, email, role, full_name, phone, state, district, created_at FROM users WHERE id = ?", (current_user["user_id"],))
    user = cursor.fetchone()
    conn.close()
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify({"user": dict(user)})

# -------------------------------------------------------------
# FARMER PROFILES
# -------------------------------------------------------------
@app.route("/api/farmer/profiles", methods=["GET"])
@token_required
def get_farmer_profiles(current_user):
    conn = get_db()
    cursor = conn.cursor()
    if current_user["role"] == "admin":
        cursor.execute("SELECT * FROM farmer_profiles ORDER BY id DESC")
    else:
        cursor.execute("SELECT * FROM farmer_profiles WHERE user_id = ? ORDER BY id DESC", (current_user["user_id"],))
    rows = cursor.fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

@app.route("/api/farmer/profiles/<int:profile_id>", methods=["GET"])
@token_required
def get_single_farmer_profile(current_user, profile_id):
    conn = get_db()
    cursor = conn.cursor()
    if current_user["role"] == "admin":
        cursor.execute("SELECT * FROM farmer_profiles WHERE id = ?", (profile_id,))
    else:
        cursor.execute("SELECT * FROM farmer_profiles WHERE id = ? AND user_id = ?", (profile_id, current_user["user_id"]))
    row = cursor.fetchone()
    conn.close()
    if not row:
        return jsonify({"error": "Profile not found"}), 404
    return jsonify(dict(row))

@app.route("/api/farmer/profiles", methods=["POST"])
@token_required
def save_farmer_profile(current_user):
    data = request.json or {}
    farmer_name = data.get("farmer_name", current_user["full_name"])
    state = data.get("state", "Gujarat")
    district = data.get("district", "Anand")
    village = data.get("village", "Central")
    land_area = float(data.get("land_area", 5.0))
    land_unit = data.get("land_unit", "Acres")
    soil_type = data.get("soil_type", "Loamy")
    soil_ph = float(data.get("soil_ph", 6.8))
    nitrogen = float(data.get("nitrogen", 140))
    phosphorus = float(data.get("phosphorus", 30))
    potassium = float(data.get("potassium", 180))
    avg_temperature = float(data.get("avg_temperature", 28))
    avg_rainfall = float(data.get("avg_rainfall", 800))
    water_availability = data.get("water_availability", "Moderate")
    irrigation_type = data.get("irrigation_type", "Drip")
    current_season = data.get("current_season", "Kharif")
    previous_crop = data.get("previous_crop", "")

    conn = get_db()
    cursor = conn.cursor()
    profile_id = data.get("id")

    if profile_id:
        cursor.execute("""
        UPDATE farmer_profiles SET
            farmer_name=?, state=?, district=?, village=?, land_area=?, land_unit=?,
            soil_type=?, soil_ph=?, nitrogen=?, phosphorus=?, potassium=?,
            avg_temperature=?, avg_rainfall=?, water_availability=?, irrigation_type=?,
            current_season=?, previous_crop=?, updated_at=CURRENT_TIMESTAMP
        WHERE id = ? AND (user_id = ? OR ? = 'admin')
        """, (farmer_name, state, district, village, land_area, land_unit, soil_type,
              soil_ph, nitrogen, phosphorus, potassium, avg_temperature, avg_rainfall,
              water_availability, irrigation_type, current_season, previous_crop,
              profile_id, current_user["user_id"], current_user["role"]))
    else:
        cursor.execute("""
        INSERT INTO farmer_profiles (
            user_id, farmer_name, state, district, village, land_area, land_unit,
            soil_type, soil_ph, nitrogen, phosphorus, potassium, avg_temperature,
            avg_rainfall, water_availability, irrigation_type, current_season, previous_crop
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (current_user["user_id"], farmer_name, state, district, village, land_area, land_unit,
              soil_type, soil_ph, nitrogen, phosphorus, potassium, avg_temperature,
              avg_rainfall, water_availability, irrigation_type, current_season, previous_crop))
        profile_id = cursor.lastrowid

    # Also log a soil record
    fertility = "High" if (nitrogen > 200 or phosphorus > 40) else ("Low" if nitrogen < 110 else "Moderate")
    cursor.execute("""
    INSERT INTO soil_records (farmer_profile_id, user_id, soil_type, ph, nitrogen, phosphorus, potassium, fertility_status, improvement_tips)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (profile_id, current_user["user_id"], soil_type, soil_ph, nitrogen, phosphorus, potassium, fertility,
          f"Soil record logged for {soil_type} with pH {soil_ph}."))

    conn.commit()
    conn.close()
    return jsonify({"message": "Profile saved successfully", "id": profile_id}), 201

# -------------------------------------------------------------
# CROPS DIRECTORY
# -------------------------------------------------------------
@app.route("/api/crops", methods=["GET"])
def get_crops():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM crops ORDER BY name ASC")
    rows = cursor.fetchall()
    conn.close()
    crops = []
    for r in rows:
        d = dict(r)
        d["suitable_soil_types"] = json.loads(d["suitable_soil_types"])
        d["suitable_seasons"] = json.loads(d["suitable_seasons"])
        crops.append(d)
    return jsonify(crops)

@app.route("/api/crops/<int:crop_id>", methods=["GET"])
def get_crop_detail(crop_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM crops WHERE id = ?", (crop_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        return jsonify({"error": "Crop not found"}), 404
    d = dict(row)
    d["suitable_soil_types"] = json.loads(d["suitable_soil_types"])
    d["suitable_seasons"] = json.loads(d["suitable_seasons"])

    cursor.execute("SELECT * FROM fertilizer_guidelines WHERE crop_id = ?", (crop_id,))
    fert = cursor.fetchone()
    if fert:
        d["fertilizer_guideline_data"] = dict(fert)
        d["fertilizer_guideline_data"]["application_stages"] = json.loads(d["fertilizer_guideline_data"]["application_stages"])

    conn.close()
    return jsonify(d)

# -------------------------------------------------------------
# POLICY MANAGEMENT (ADMIN)
# -------------------------------------------------------------
@app.route("/api/policies", methods=["GET"])
@token_required
def get_policies(current_user):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM crop_policies ORDER BY priority DESC, id ASC")
    rows = cursor.fetchall()
    conn.close()
    policies = []
    for r in rows:
        d = dict(r)
        d["conditions"] = json.loads(d["conditions_json"])
        d["target_crop_names"] = json.loads(d["target_crop_names"])
        policies.append(d)
    return jsonify(policies)

@app.route("/api/policies", methods=["POST"])
@admin_required
def create_policy(current_user):
    data = request.json or {}
    name = data.get("policy_name", "").strip()
    code = data.get("code", "").strip()
    conditions = data.get("conditions", {})
    action_type = data.get("action_type", "RECOMMEND")
    target_crops = data.get("target_crop_names", ["ALL"])
    modifier = float(data.get("score_modifier", 20.0))
    priority = int(data.get("priority", 50))
    desc = data.get("description", "").strip()
    reason = data.get("reason_template", "").strip()
    warning = data.get("warning_message", "")
    is_active = 1 if data.get("is_active", True) else 0

    if not name or not code or not desc:
        return jsonify({"error": "Policy name, code, and description are required"}), 400

    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute("""
        INSERT INTO crop_policies (
            policy_name, code, conditions_json, action_type, target_crop_names,
            score_modifier, priority, description, reason_template, warning_message,
            is_active, created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (name, code, json.dumps(conditions), action_type, json.dumps(target_crops),
              modifier, priority, desc, reason, warning, is_active, current_user["user_id"]))
        policy_id = cursor.lastrowid
        conn.commit()
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({"error": "Policy code already exists"}), 409
    conn.close()
    return jsonify({"message": "Policy created successfully", "id": policy_id}), 201

@app.route("/api/policies/<int:policy_id>", methods=["PUT"])
@admin_required
def update_policy(current_user, policy_id):
    data = request.json or {}
    name = data.get("policy_name")
    conditions = data.get("conditions")
    action_type = data.get("action_type")
    target_crops = data.get("target_crop_names")
    modifier = data.get("score_modifier")
    priority = data.get("priority")
    desc = data.get("description")
    reason = data.get("reason_template")
    warning = data.get("warning_message")
    is_active = 1 if data.get("is_active", True) else 0

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
    UPDATE crop_policies SET
        policy_name=?, conditions_json=?, action_type=?, target_crop_names=?,
        score_modifier=?, priority=?, description=?, reason_template=?,
        warning_message=?, is_active=?, updated_at=CURRENT_TIMESTAMP
    WHERE id = ?
    """, (name, json.dumps(conditions), action_type, json.dumps(target_crops),
          float(modifier), int(priority), desc, reason, warning, is_active, policy_id))
    conn.commit()
    conn.close()
    return jsonify({"message": "Policy updated successfully"})

@app.route("/api/policies/<int:policy_id>/toggle", methods=["PATCH"])
@admin_required
def toggle_policy(current_user, policy_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT is_active FROM crop_policies WHERE id = ?", (policy_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        return jsonify({"error": "Policy not found"}), 404
    new_status = 0 if row["is_active"] == 1 else 1
    cursor.execute("UPDATE crop_policies SET is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", (new_status, policy_id))
    conn.commit()
    conn.close()
    return jsonify({"message": f"Policy status updated to {'active' if new_status else 'inactive'}", "is_active": new_status})

@app.route("/api/policies/<int:policy_id>", methods=["DELETE"])
@admin_required
def delete_policy(current_user, policy_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM crop_policies WHERE id = ?", (policy_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "Policy deleted successfully"})

# -------------------------------------------------------------
# RECOMMENDATION ENGINE
# -------------------------------------------------------------
@app.route("/api/recommendations/evaluate", methods=["POST"])
@token_required
def evaluate_recommendation(current_user):
    data = request.json or {}
    conn = get_db()
    
    # Run the rule-based expert engine
    result = evaluate_crop_suitability(data, conn)

    # Save recommendation to database
    cursor = conn.cursor()
    best = result.get("best_crop")
    if best:
        cursor.execute("""
        INSERT INTO crop_recommendations (
            user_id, farmer_profile_id, best_crop_id, best_crop_name,
            suitability_score, soil_compatibility, water_compatibility,
            growing_duration, suitable_season, alternatives_json,
            triggered_rules_json, warnings_json, fertilizer_advice_json,
            irrigation_advice_json, explanation
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            current_user["user_id"],
            data.get("farmer_profile_id"),
            best["crop_id"],
            best["crop_name"],
            best["score"],
            best["soil_compatibility"],
            best["water_compatibility"],
            best["growing_duration"],
            data.get("current_season", "Kharif"),
            json.dumps(result.get("alternatives", [])),
            json.dumps(result.get("global_triggered_rules", [])),
            json.dumps(best.get("warnings", [])),
            json.dumps(best.get("fertilizer_advice", {})),
            json.dumps(best.get("irrigation_advice", {})),
            result.get("explanation", "")
        ))
        rec_id = cursor.lastrowid

        # Log to audit history
        cursor.execute("""
        INSERT INTO recommendation_history (recommendation_id, user_id, action_taken, notes)
        VALUES (?, ?, 'Generated', ?)
        """, (rec_id, current_user["user_id"], f"Generated recommendation for {best['crop_name']} (score {best['score']})."))

        conn.commit()
        result["recommendation_id"] = rec_id

    conn.close()
    return jsonify(result)

@app.route("/api/recommendations/history", methods=["GET"])
@token_required
def get_recommendation_history(current_user):
    conn = get_db()
    cursor = conn.cursor()
    if current_user["role"] == "admin":
        cursor.execute("""
        SELECT cr.*, u.full_name as farmer_user_name
        FROM crop_recommendations cr
        LEFT JOIN users u ON cr.user_id = u.id
        ORDER BY cr.id DESC LIMIT 50
        """)
    else:
        cursor.execute("""
        SELECT cr.*, u.full_name as farmer_user_name
        FROM crop_recommendations cr
        LEFT JOIN users u ON cr.user_id = u.id
        WHERE cr.user_id = ?
        ORDER BY cr.id DESC LIMIT 50
        """, (current_user["user_id"],))
    rows = cursor.fetchall()
    conn.close()

    history = []
    for r in rows:
        d = dict(r)
        d["alternatives"] = json.loads(d["alternatives_json"]) if d["alternatives_json"] else []
        d["triggered_rules"] = json.loads(d["triggered_rules_json"]) if d["triggered_rules_json"] else []
        d["warnings"] = json.loads(d["warnings_json"]) if d["warnings_json"] else []
        d["fertilizer_advice"] = json.loads(d["fertilizer_advice_json"]) if d["fertilizer_advice_json"] else {}
        d["irrigation_advice"] = json.loads(d["irrigation_advice_json"]) if d["irrigation_advice_json"] else {}
        history.append(d)
    return jsonify(history)

@app.route("/api/recommendations/<int:rec_id>", methods=["GET"])
@token_required
def get_single_recommendation(current_user, rec_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT cr.*, u.full_name as farmer_user_name FROM crop_recommendations cr LEFT JOIN users u ON cr.user_id = u.id WHERE cr.id = ?", (rec_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        return jsonify({"error": "Recommendation not found"}), 404
    d = dict(row)
    d["alternatives"] = json.loads(d["alternatives_json"]) if d["alternatives_json"] else []
    d["triggered_rules"] = json.loads(d["triggered_rules_json"]) if d["triggered_rules_json"] else []
    d["warnings"] = json.loads(d["warnings_json"]) if d["warnings_json"] else []
    d["fertilizer_advice"] = json.loads(d["fertilizer_advice_json"]) if d["fertilizer_advice_json"] else {}
    d["irrigation_advice"] = json.loads(d["irrigation_advice_json"]) if d["irrigation_advice_json"] else {}
    return jsonify(d)

# -------------------------------------------------------------
# SOIL ANALYSIS MODULE
# -------------------------------------------------------------
@app.route("/api/soil/analyze", methods=["POST"])
@token_required
def soil_analysis_endpoint(current_user):
    data = request.json or {}
    ph = float(data.get("ph", 6.8))
    n = float(data.get("nitrogen", 140))
    p = float(data.get("phosphorus", 30))
    k = float(data.get("potassium", 180))
    soil_type = data.get("soil_type", "Loamy")

    analysis = analyze_soil_health(ph, n, p, k, soil_type)
    return jsonify(analysis)

@app.route("/api/soil/records", methods=["GET"])
@token_required
def get_soil_records(current_user):
    conn = get_db()
    cursor = conn.cursor()
    if current_user["role"] == "admin":
        cursor.execute("SELECT * FROM soil_records ORDER BY id DESC LIMIT 50")
    else:
        cursor.execute("SELECT * FROM soil_records WHERE user_id = ? ORDER BY id DESC LIMIT 50", (current_user["user_id"],))
    rows = cursor.fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

# -------------------------------------------------------------
# WEATHER & SEASONS MODULE
# -------------------------------------------------------------
@app.route("/api/weather", methods=["GET"])
def get_weather():
    state = request.args.get("state")
    district = request.args.get("district")
    conn = get_db()
    cursor = conn.cursor()
    if state and district:
        cursor.execute("SELECT * FROM weather_records WHERE LOWER(state) = LOWER(?) AND LOWER(district) = LOWER(?)", (state, district))
    elif state:
        cursor.execute("SELECT * FROM weather_records WHERE LOWER(state) = LOWER(?)", (state,))
    else:
        cursor.execute("SELECT * FROM weather_records ORDER BY id ASC")
    rows = cursor.fetchall()
    conn.close()
    records = []
    for r in rows:
        d = dict(r)
        d["forecast"] = json.loads(d["forecast_json"]) if d["forecast_json"] else []
        records.append(d)
    return jsonify(records)

# -------------------------------------------------------------
# FERTILIZER & IRRIGATION ADVISOR
# -------------------------------------------------------------
@app.route("/api/fertilizer/guidelines", methods=["GET"])
def get_fertilizer_guidelines():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT fg.*, c.name as crop_name, c.image_url FROM fertilizer_guidelines fg JOIN crops c ON fg.crop_id = c.id")
    rows = cursor.fetchall()
    conn.close()
    guidelines = []
    for r in rows:
        d = dict(r)
        d["application_stages"] = json.loads(d["application_stages"]) if d["application_stages"] else []
        guidelines.append(d)
    return jsonify(guidelines)

@app.route("/api/fertilizer/calculate", methods=["POST"])
def calculate_fertilizer_advice():
    data = request.json or {}
    crop_id = data.get("crop_id")
    soil_n = float(data.get("nitrogen", 120))
    soil_p = float(data.get("phosphorus", 25))
    soil_k = float(data.get("potassium", 180))
    land_acres = float(data.get("land_area", 1.0))

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM fertilizer_guidelines WHERE crop_id = ?", (crop_id,))
    guideline = cursor.fetchone()
    conn.close()

    if not guideline:
        return jsonify({"error": "Guideline not found for selected crop"}), 404

    base_n = guideline["baseline_n"]
    base_p = guideline["baseline_p"]
    base_k = guideline["baseline_k"]

    # Soil test deficit adjustment:
    # If soil is low, adjust baseline by +20%; if high, adjust by -20%
    n_factor = 1.25 if soil_n < 110 else (0.8 if soil_n > 220 else 1.0)
    p_factor = 1.25 if soil_p < 20 else (0.8 if soil_p > 50 else 1.0)
    k_factor = 1.20 if soil_k < 120 else (0.85 if soil_k > 250 else 1.0)

    recommended_n_per_acre = round(base_n * n_factor, 1)
    recommended_p_per_acre = round(base_p * p_factor, 1)
    recommended_k_per_acre = round(base_k * k_factor, 1)

    total_n = round(recommended_n_per_acre * land_acres, 1)
    total_p = round(recommended_p_per_acre * land_acres, 1)
    total_k = round(recommended_k_per_acre * land_acres, 1)

    # Convert to standard commercial fertilizer quantities:
    # Urea (46% N) -> total_n / 0.46
    # DAP (18% N, 46% P) -> total_p / 0.46
    # MOP (60% K) -> total_k / 0.60
    dap_bags_50kg = round((total_p / 0.46) / 50.0, 1)
    n_from_dap = (dap_bags_50kg * 50.0) * 0.18
    remaining_n = max(0, total_n - n_from_dap)
    urea_bags_50kg = round((remaining_n / 0.46) / 50.0, 1)
    mop_bags_50kg = round((total_k / 0.60) / 50.0, 1)

    return jsonify({
        "crop_name": guideline["crop_name"],
        "land_acres": land_acres,
        "recommended_n_per_acre": recommended_n_per_acre,
        "recommended_p_per_acre": recommended_p_per_acre,
        "recommended_k_per_acre": recommended_k_per_acre,
        "total_n_required": total_n,
        "total_p_required": total_p,
        "total_k_required": total_k,
        "fertilizer_products": [
            {"product": "Urea (46% N)", "bags_50kg": urea_bags_50kg, "kg": round(urea_bags_50kg * 50, 1)},
            {"product": "DAP (18-46-0)", "bags_50kg": dap_bags_50kg, "kg": round(dap_bags_50kg * 50, 1)},
            {"product": "MOP (60% K₂O)", "bags_50kg": mop_bags_50kg, "kg": round(mop_bags_50kg * 50, 1)}
        ],
        "organic_alternatives": guideline["organic_alternatives"],
        "application_stages": json.loads(guideline["application_stages"]),
        "precautions": guideline["precautions"],
        "disclaimer": "Verify fertilizer requirements through official soil testing laboratories or agricultural extension officers before field application."
    })

# -------------------------------------------------------------
# ANALYTICS AND DASHBOARD OVERVIEW
# -------------------------------------------------------------
@app.route("/api/analytics/overview", methods=["GET"])
@token_required
def get_analytics_overview(current_user):
    conn = get_db()
    cursor = conn.cursor()

    # Total crops
    cursor.execute("SELECT COUNT(*) as count FROM crops")
    total_crops = cursor.fetchone()["count"]

    # Total recommendations
    cursor.execute("SELECT COUNT(*) as count FROM crop_recommendations")
    total_recommendations = cursor.fetchone()["count"]

    # Total policies
    cursor.execute("SELECT COUNT(*) as count FROM crop_policies WHERE is_active = 1")
    active_policies = cursor.fetchone()["count"]

    cursor.execute("SELECT COUNT(*) as count FROM crop_policies")
    total_policies = cursor.fetchone()["count"]

    # Most recommended crops
    cursor.execute("""
    SELECT best_crop_name, COUNT(*) as count, AVG(suitability_score) as avg_score
    FROM crop_recommendations
    GROUP BY best_crop_name
    ORDER BY count DESC LIMIT 6
    """)
    top_crops = [dict(r) for r in cursor.fetchall()]

    # Seasonal breakdown
    cursor.execute("""
    SELECT suitable_season as season, COUNT(*) as count
    FROM crop_recommendations
    GROUP BY suitable_season
    """)
    seasonal_data = [dict(r) for r in cursor.fetchall()]

    # Soil records summary
    cursor.execute("""
    SELECT fertility_status, COUNT(*) as count
    FROM soil_records
    GROUP BY fertility_status
    """)
    soil_fertility_data = [dict(r) for r in cursor.fetchall()]

    # Recent recommendations
    if current_user["role"] == "admin":
        cursor.execute("""
        SELECT cr.*, u.full_name as farmer_name
        FROM crop_recommendations cr
        LEFT JOIN users u ON cr.user_id = u.id
        ORDER BY cr.id DESC LIMIT 5
        """)
    else:
        cursor.execute("""
        SELECT cr.*, u.full_name as farmer_name
        FROM crop_recommendations cr
        LEFT JOIN users u ON cr.user_id = u.id
        WHERE cr.user_id = ?
        ORDER BY cr.id DESC LIMIT 5
        """, (current_user["user_id"],))
    recent = [dict(r) for r in cursor.fetchall()]

    conn.close()

    return jsonify({
        "total_crops": total_crops,
        "total_recommendations": total_recommendations,
        "active_policies": active_policies,
        "total_policies": total_policies,
        "current_season": "Rabi",
        "top_crops": top_crops,
        "seasonal_data": seasonal_data,
        "soil_fertility_data": soil_fertility_data,
        "recent_recommendations": recent
    })

if __name__ == "__main__":
    init_db()
    print("CropWise AI Backend Server starting on port 5000...")
    app.run(host="0.0.0.0", port=5000, debug=True)
