import json
import sqlite3

def evaluate_crop_suitability(profile, db_conn):
    """
    Policy-Based Decision Engine for Crop Selection.
    Evaluates farmer's soil, weather, water, season, and history against
    crop requirements and admin-configured IF-THEN policies.
    """
    cursor = db_conn.cursor()

    # 1. Fetch all crops
    cursor.execute("SELECT * FROM crops")
    crops_raw = cursor.fetchall()
    crops = [dict(c) for c in crops_raw]

    # 2. Fetch all active policies sorted by priority (higher priority first)
    cursor.execute("SELECT * FROM crop_policies WHERE is_active = 1 ORDER BY priority DESC")
    policies_raw = cursor.fetchall()
    policies = [dict(p) for p in policies_raw]

    # Normalize profile data
    soil_type = (profile.get("soil_type") or "").strip().title()
    ph = float(profile.get("soil_ph", 6.5))
    nitrogen = float(profile.get("nitrogen", 150))
    phosphorus = float(profile.get("phosphorus", 30))
    potassium = float(profile.get("potassium", 180))
    temp = float(profile.get("avg_temperature", 25))
    rainfall = float(profile.get("avg_rainfall", 800))
    water = (profile.get("water_availability") or "Moderate").strip().title()
    irrigation = (profile.get("irrigation_type") or "Rainfed").strip()
    season = (profile.get("current_season") or "Kharif").strip().title()
    prev_crop = (profile.get("previous_crop") or "").strip()

    evaluated_crops = []
    global_triggered_rules = []

    for crop in crops:
        suitable_soils = json.loads(crop["suitable_soil_types"])
        suitable_seasons = json.loads(crop["suitable_seasons"])
        
        # Base criteria evaluation (out of 50 base points)
        base_score = 40.0
        reasons = []
        warnings = []
        is_rejected = False
        rejection_reason = ""
        triggered_rules_for_crop = []

        # 1. Soil Match Check
        soil_matched = any(s.lower() == soil_type.lower() for s in suitable_soils)
        if soil_matched:
            base_score += 15.0
            reasons.append(f"Soil '{soil_type}' is highly compatible with {crop['name']}.")
        else:
            base_score -= 15.0
            reasons.append(f"Soil '{soil_type}' is suboptimal; {crop['name']} prefers {', '.join(suitable_soils)}.")

        # 2. Season Match Check
        season_matched = any(s.lower() == season.lower() for s in suitable_seasons)
        if season_matched:
            base_score += 15.0
            reasons.append(f"Current season '{season}' perfectly matches cultivation window.")
        else:
            base_score -= 25.0
            reasons.append(f"{crop['name']} is traditionally grown in {', '.join(suitable_seasons)}, not {season}.")

        # 3. pH Suitability Check
        if crop["min_ph"] <= ph <= crop["max_ph"]:
            base_score += 10.0
        elif abs(ph - crop["min_ph"]) <= 0.5 or abs(ph - crop["max_ph"]) <= 0.5:
            base_score -= 5.0
            warnings.append(f"Soil pH ({ph}) is marginally outside optimal range ({crop['min_ph']} - {crop['max_ph']}).")
        else:
            base_score -= 20.0
            warnings.append(f"Soil pH ({ph}) is unsuitable for {crop['name']} (requires {crop['min_ph']} - {crop['max_ph']}). Soil amendment needed.")

        # 4. Temperature Check
        if crop["min_temp"] <= temp <= crop["max_temp"]:
            base_score += 10.0
        else:
            temp_diff = min(abs(temp - crop["min_temp"]), abs(temp - crop["max_temp"]))
            base_score -= min(25.0, temp_diff * 4)
            warnings.append(f"Average temperature ({temp}°C) deviates from {crop['name']}'s optimum range ({crop['min_temp']}°C - {crop['max_temp']}°C).")

        # 5. Rainfall & Water Availability Check
        if crop["water_requirement"] == "High":
            if water == "High" or (rainfall >= crop["min_rainfall"] and irrigation not in ["Rainfed"]):
                base_score += 10.0
            elif water == "Low" and irrigation in ["Rainfed"]:
                base_score -= 35.0
                warnings.append(f"{crop['name']} requires high water availability; severe moisture stress risk under rainfed conditions.")
            else:
                base_score -= 10.0
        elif crop["water_requirement"] == "Low":
            if water == "Low" or rainfall < 600:
                base_score += 10.0
                reasons.append(f"{crop['name']} thrives in low-water/drought-prone environments.")
        else: # Moderate
            base_score += 5.0

        # Now evaluate all active POLICY RULES
        for policy in policies:
            cond = json.loads(policy["conditions_json"])
            target_crops = json.loads(policy["target_crop_names"])

            # Check if this policy targets this crop or ALL
            targets_this_crop = ("ALL" in target_crops) or (crop["name"] in target_crops)
            if not targets_this_crop and policy["action_type"] != "WARN":
                continue

            # Evaluate condition logic
            matches = evaluate_condition(cond, {
                "soil_type": soil_type,
                "ph": ph,
                "nitrogen": nitrogen,
                "phosphorus": phosphorus,
                "potassium": potassium,
                "temperature": temp,
                "rainfall": rainfall,
                "water_availability": water,
                "irrigation_type": irrigation,
                "season": season,
                "previous_crop": prev_crop,
                "crop_name": crop["name"],
                "crop_water_req": crop["water_requirement"],
                "crop_category": crop["category"],
                "drought_tolerant": crop.get("drought_tolerant", 0)
            })

            if matches:
                rule_record = {
                    "rule_id": policy["id"],
                    "code": policy["code"],
                    "name": policy["policy_name"],
                    "priority": policy["priority"],
                    "action": policy["action_type"],
                    "impact": policy["score_modifier"],
                    "reason": policy["reason_template"].replace("{crop}", crop["name"]).replace("{soil}", soil_type).replace("{season}", season)
                }
                triggered_rules_for_crop.append(rule_record)

                if not any(r["code"] == rule_record["code"] for r in global_triggered_rules):
                    global_triggered_rules.append(rule_record)

                if policy["action_type"] == "RECOMMEND" or policy["action_type"] == "BOOST":
                    base_score += policy["score_modifier"]
                    reasons.append(rule_record["reason"])
                elif policy["action_type"] == "PENALIZE":
                    base_score += policy["score_modifier"] # modifier is negative
                    reasons.append(rule_record["reason"])
                elif policy["action_type"] == "REJECT":
                    is_rejected = True
                    rejection_reason = rule_record["reason"]
                    base_score = 0
                elif policy["action_type"] == "WARN":
                    if policy["warning_message"]:
                        warn_msg = policy["warning_message"].replace("{crop}", crop["name"]).replace("{soil}", soil_type)
                        warnings.append(warn_msg)

        # Check crop rotation penalty (if previous crop was same)
        if prev_crop and prev_crop.lower() == crop["name"].lower():
            base_score -= 18.0
            warnings.append(f"Crop Monoculture Risk: Cultivating {crop['name']} consecutively after {prev_crop} increases soil pest accumulation and nutrient depletion.")

        # Clamp suitability score between 0 and 100
        final_score = 0.0 if is_rejected else max(5.0, min(99.0, round(base_score, 1)))

        # Fetch fertilizer guideline
        cursor.execute("SELECT * FROM fertilizer_guidelines WHERE crop_id = ?", (crop["id"],))
        fert_row = cursor.fetchone()
        fert_advice = dict(fert_row) if fert_row else {
            "baseline_n": 100, "baseline_p": 50, "baseline_k": 50,
            "application_stages": "Basal and top dressing at active growth stage",
            "organic_alternatives": "Farmyard manure (FYM), Vermicompost",
            "precautions": "Conduct local soil laboratory test before application."
        }

        # Irrigation advice based on availability and crop requirement
        irrigation_advice = generate_irrigation_advice(crop, water, irrigation)

        evaluated_crops.append({
            "crop_id": crop["id"],
            "crop_name": crop["name"],
            "scientific_name": crop["scientific_name"],
            "category": crop["category"],
            "score": final_score,
            "is_rejected": is_rejected,
            "rejection_reason": rejection_reason,
            "soil_compatibility": "Excellent" if soil_matched else "Moderate",
            "water_compatibility": f"{water} availability vs {crop['water_requirement']} demand",
            "growing_duration": crop["growing_duration_days"],
            "expected_yield": crop["expected_yield_per_acre"],
            "suitable_seasons": suitable_seasons,
            "image_url": crop["image_url"],
            "description": crop["description"],
            "reasons": reasons,
            "warnings": warnings,
            "triggered_rules": triggered_rules_for_crop,
            "fertilizer_advice": fert_advice,
            "irrigation_advice": irrigation_advice
        })

    # Sort evaluated crops by score descending
    evaluated_crops.sort(key=lambda x: x["score"], reverse=True)

    viable_crops = [c for c in evaluated_crops if not c["is_rejected"] and c["score"] >= 35.0]
    rejected_crops = [c for c in evaluated_crops if c["is_rejected"] or c["score"] < 35.0]

    best_crop = viable_crops[0] if viable_crops else (evaluated_crops[0] if evaluated_crops else None)
    alternatives = viable_crops[1:5] if len(viable_crops) > 1 else []

    # Overall explanation
    if best_crop:
        explanation = (
            f"Based on policy-based decision analysis for {soil_type} soil in {season} season, "
            f"'{best_crop['crop_name']}' emerges as the top-ranking candidate with a suitability score of {best_crop['score']}/100. "
            f"This decision is supported by {len(best_crop['triggered_rules'])} matching policy rules. "
            f"Main recommendation driver: {best_crop['reasons'][0] if best_crop['reasons'] else 'General agro-climatic alignment.'}"
        )
    else:
        explanation = "No highly suitable crop could be recommended under current harsh agro-climatic constraints."

    # Soil analysis overview
    soil_analysis = analyze_soil_health(ph, nitrogen, phosphorus, potassium, soil_type)

    return {
        "best_crop": best_crop,
        "alternatives": alternatives,
        "rejected_crops": rejected_crops[:5],
        "all_ranked_crops": evaluated_crops,
        "global_triggered_rules": global_triggered_rules,
        "soil_analysis": soil_analysis,
        "explanation": explanation,
        "disclaimer": "Suitability scores are rule-based expert estimations based on agronomic models, not guaranteed economic yields or profits. Verify inputs with local agricultural extension offices or Krishi Vigyan Kendra (KVK)."
    }

def evaluate_condition(cond, ctx):
    """
    Evaluates condition criteria dictionary against context.
    Supports operators: ==, !=, in, not_in, >, >=, <, <=, between
    """
    if not cond:
        return True

    # If condition is a list of sub-conditions (AND logic)
    if isinstance(cond, list):
        return all(evaluate_condition(item, ctx) for item in cond)

    # Dictionary condition
    # e.g. {"soil_type": "Clay", "water_availability": "High", "season": "Kharif"}
    # e.g. {"ph": {"<": 5.5}} or {"temperature": {">": 38}}
    for key, rule_val in cond.items():
        ctx_val = ctx.get(key)
        if ctx_val is None:
            # check alias
            if key == "water" and "water_availability" in ctx:
                ctx_val = ctx["water_availability"]
            elif key == "irrigation" and "irrigation_type" in ctx:
                ctx_val = ctx["irrigation_type"]
            else:
                return False

        if isinstance(rule_val, dict):
            for op, val in rule_val.items():
                if op == "==" and ctx_val != val:
                    return False
                elif op == "!=" and ctx_val == val:
                    return False
                elif op == ">" and not (float(ctx_val) > float(val)):
                    return False
                elif op == ">=" and not (float(ctx_val) >= float(val)):
                    return False
                elif op == "<" and not (float(ctx_val) < float(val)):
                    return False
                elif op == "<=" and not (float(ctx_val) <= float(val)):
                    return False
                elif op == "between":
                    min_v, max_v = val
                    if not (min_v <= float(ctx_val) <= max_v):
                        return False
                elif op == "in":
                    if str(ctx_val).lower() not in [str(x).lower() for x in val]:
                        return False
                elif op == "not_in":
                    if str(ctx_val).lower() in [str(x).lower() for x in val]:
                        return False
        elif isinstance(rule_val, list):
            if str(ctx_val).lower() not in [str(x).lower() for x in rule_val]:
                return False
        else:
            if str(ctx_val).strip().lower() != str(rule_val).strip().lower():
                return False

    return True

def analyze_soil_health(ph, n, p, k, soil_type):
    """Generates detailed soil health diagnostic and fertility status."""
    # pH status
    if ph < 5.5:
        ph_status = "Strongly Acidic"
        ph_tip = "Apply agricultural lime (calcium carbonate) or dolomite to elevate pH above 6.0."
    elif 5.5 <= ph < 6.5:
        ph_status = "Moderately Acidic"
        ph_tip = "Slightly acidic; suitable for cereals and pulses, minimal liming may benefit vegetables."
    elif 6.5 <= ph <= 7.5:
        ph_status = "Optimal / Neutral"
        ph_tip = "Excellent balanced pH. Maximum nutrient bioavailability for most crops."
    elif 7.5 < ph <= 8.5:
        ph_status = "Moderately Alkaline"
        ph_tip = "Alkaline tendency. Apply gypsum and organic matter/compost to reduce pH."
    else:
        ph_status = "Strongly Alkaline / Saline"
        ph_tip = "High salinity or alkalinity risk. Gypsum treatment, leaching, and sulfur incorporation advised."

    # NPK ratings
    # Standard Indian Agricultural norms (kg/ha):
    # N: Low < 280, Medium 280-560, High > 560 (or per acre ~ < 115, 115-225, > 225)
    n_rating = "Low" if n < 120 else ("High" if n > 220 else "Medium")
    p_rating = "Low" if p < 20 else ("High" if p > 50 else "Medium")
    k_rating = "Low" if k < 120 else ("High" if k > 250 else "Medium")

    overall_fertility = "High" if (n_rating == "High" or p_rating == "High") and k_rating != "Low" else (
        "Low" if n_rating == "Low" and p_rating == "Low" else "Moderate"
    )

    improvement_suggestions = [
        f"Soil reaction: {ph_status}. {ph_tip}",
        "Nitrogen: " + ("Incorporate green manuring (Dhaincha/Sunhemp) and urea top-dressing." if n_rating == "Low" else "Optimal nitrogen level; avoid excess synthetic nitrogen to prevent lodging."),
        "Phosphorus: " + ("Apply Single Super Phosphate (SSP) or DAP at root depth." if p_rating == "Low" else "Phosphorus reserves are satisfactory."),
        "Potassium: " + ("Apply Muriate of Potash (MOP) to improve crop stress resilience." if k_rating == "Low" else "Potassium level is adequate for disease resistance."),
        "Organic Carbon Boost: Incorporate 5 tons of well-rotted FYM or 2 tons of vermicompost per acre annually."
    ]

    return {
        "ph": ph,
        "ph_status": ph_status,
        "nitrogen": n,
        "nitrogen_status": n_rating,
        "phosphorus": p,
        "phosphorus_status": p_rating,
        "potassium": k,
        "potassium_status": k_rating,
        "soil_type": soil_type,
        "fertility_status": overall_fertility,
        "improvement_suggestions": improvement_suggestions
    }

def generate_irrigation_advice(crop, water_availability, irrigation_type):
    """Provides tailored irrigation scheduling and water conservation methods."""
    req = crop.get("water_requirement", "Moderate")
    name = crop.get("name", "Crop")

    if req == "High":
        frequency = "Every 3–5 days during vegetative and flowering stages"
        method = "Drip irrigation or furrow irrigation with mulching"
        conservation = "Construct bunds to retain water; apply straw mulching to curb evaporation by 30%."
    elif req == "Low":
        frequency = "Every 12–18 days or strictly critical growth stages (pre-flowering & pod filling)"
        method = "Sprinkler or alternate furrow irrigation"
        conservation = "Drip irrigation saves up to 50% water. Utilize drought-tolerant bio-stimulants."
    else:
        frequency = "Every 7–10 days depending on soil moisture retention"
        method = "Micro-sprinkler or controlled flood irrigation"
        conservation = "Irrigate during evening hours to minimize evapotranspiration."

    critical_stages = "Germination, Tillering/Flowering, and Grain/Fruit filling stage."

    return {
        "crop_name": name,
        "water_requirement": req,
        "recommended_frequency": frequency,
        "preferred_method": method,
        "conservation_technique": conservation,
        "critical_stages": critical_stages,
        "irrigation_type_status": f"Current system: {irrigation_type}. Efficiency can be boosted by upgrading to Micro/Drip."
    }
