import hashlib
import json
import sqlite3
from models import init_db, get_db

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def seed_database():
    init_db()
    conn = get_db()
    cursor = conn.cursor()

    # Clear existing data
    cursor.execute("DELETE FROM recommendation_history")
    cursor.execute("DELETE FROM crop_recommendations")
    cursor.execute("DELETE FROM fertilizer_guidelines")
    cursor.execute("DELETE FROM weather_records")
    cursor.execute("DELETE FROM crop_policies")
    cursor.execute("DELETE FROM crops")
    cursor.execute("DELETE FROM soil_records")
    cursor.execute("DELETE FROM farmer_profiles")
    cursor.execute("DELETE FROM users")

    # 1. Users
    users_data = [
        (1, "admin", "admin@cropwise.ai", hash_password("admin123"), "admin", "Dr. A. K. Swaminathan", "+91 98765 00001", "New Delhi", "Central Delhi"),
        (2, "ramesh", "ramesh@cropwise.ai", hash_password("farmer123"), "farmer", "Rameshwar Patel", "+91 98250 12345", "Gujarat", "Anand"),
        (3, "sunita", "sunita@cropwise.ai", hash_password("farmer123"), "farmer", "Sunita Deshmukh", "+91 94220 54321", "Maharashtra", "Nagpur"),
        (4, "harpreet", "harpreet@cropwise.ai", hash_password("farmer123"), "farmer", "Sardar Harpreet Singh", "+91 98140 67890", "Punjab", "Ludhiana"),
    ]
    cursor.executemany("""
    INSERT INTO users (id, username, email, password_hash, role, full_name, phone, state, district)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, users_data)

    # 2. Crops
    crops_data = [
        (
            1, "Rice (Paddy)", "Oryza sativa", "Cereal",
            json.dumps(["Clay", "Clay Loam", "Silty Clay"]),
            5.5, 7.5, 20.0, 38.0, 1000.0, 2500.0, "High",
            json.dumps(["Kharif"]), 125, "25-30 Quintals",
            "N: 100-120, P: 50-60, K: 40-50 kg/ha", "Maintain 2-5 cm standing water till grain hardening",
            0, "https://images.unsplash.com/photo-1536657464919-892534f60d6e?w=600",
            "Staple cereal crop thriving in waterlogged clay soils during warm humid monsoon seasons."
        ),
        (
            2, "Wheat", "Triticum aestivum", "Cereal",
            json.dumps(["Loamy", "Clay Loam", "Sandy Loam"]),
            6.0, 7.5, 12.0, 25.0, 350.0, 650.0, "Moderate",
            json.dumps(["Rabi"]), 130, "18-22 Quintals",
            "N: 120, P: 60, K: 40 kg/ha with zinc sulfate", "4 to 6 critical irrigations: CRI stage is paramount",
            0, "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600",
            "Premier winter staple cereal that demands cool early vegetative conditions and bright sunshine during grain fill."
        ),
        (
            3, "Chickpea (Gram)", "Cicer arietinum", "Pulse",
            json.dumps(["Sandy Loam", "Sandy", "Loamy", "Black"]),
            6.0, 8.0, 15.0, 30.0, 300.0, 600.0, "Low",
            json.dumps(["Rabi"]), 105, "8-12 Quintals",
            "N: 20-25, P: 50, K: 20 kg/ha + Rhizobium inoculation", "1-2 light irrigations at pre-flowering and pod development",
            1, "https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?w=600",
            "Hardy drought-tolerant legume that enriches soil through atmospheric nitrogen fixation."
        ),
        (
            4, "Cotton", "Gossypium hirsutum", "Cash Crop",
            json.dumps(["Black", "Deep Clay", "Loamy"]),
            6.0, 8.2, 22.0, 35.0, 600.0, 1100.0, "Moderate",
            json.dumps(["Kharif"]), 165, "12-16 Quintals (Kapas)",
            "N: 120-150, P: 60, K: 60 kg/ha split application", "Irrigate every 12-15 days during squaring and boll development",
            0, "https://images.unsplash.com/photo-1606041008023-472dfb5e530f?w=600",
            "Important commercial fiber crop requiring deep moisture-retentive black cotton soils (Vertisols)."
        ),
        (
            5, "Soybean", "Glycine max", "Oilseed",
            json.dumps(["Black", "Loamy", "Clay Loam"]),
            6.2, 7.5, 20.0, 32.0, 650.0, 1000.0, "Moderate",
            json.dumps(["Kharif"]), 95, "10-14 Quintals",
            "N: 30, P: 60, K: 40 kg/ha with Bradyrhizobium culture", "Usually rainfed; supplemental irrigation during flowering if dry spell",
            0, "https://images.unsplash.com/photo-1599818816935-8575a74659f8?w=600",
            "Major protein and oilseed crop celebrated for restoring soil fertility and short maturity window."
        ),
        (
            6, "Maize (Corn)", "Zea mays", "Cereal",
            json.dumps(["Loamy", "Sandy Loam", "Clay Loam"]),
            5.8, 7.8, 18.0, 35.0, 500.0, 900.0, "Moderate",
            json.dumps(["Kharif", "Rabi", "Zaid"]), 110, "20-25 Quintals",
            "N: 120, P: 60, K: 50 kg/ha in 3 split doses", "Critical stages: Knee-high, Tasseling, and Silking",
            0, "https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=600",
            "Versatile queen of cereals adapted across diverse seasons, widely utilized for food, poultry feed, and starch."
        ),
        (
            7, "Pearl Millet (Bajra)", "Pennisetum glaucum", "Cereal",
            json.dumps(["Sandy", "Sandy Loam", "Arid"]),
            6.5, 8.5, 25.0, 42.0, 250.0, 550.0, "Low",
            json.dumps(["Kharif", "Zaid"]), 85, "12-16 Quintals",
            "N: 60-80, P: 40, K: 0-20 kg/ha", "Tolerates severe drought; 1 protective irrigation if drought exceeds 20 days",
            1, "https://images.unsplash.com/photo-1594489428504-5c0c480a15fd?w=600",
            "Nutri-cereal highly resilient to acute heat and drought, flourishing in nutrient-poor sandy soils."
        ),
        (
            8, "Mustard (Rapeseed)", "Brassica juncea", "Oilseed",
            json.dumps(["Sandy Loam", "Loamy", "Clay Loam"]),
            6.0, 7.8, 12.0, 26.0, 300.0, 500.0, "Low",
            json.dumps(["Rabi"]), 115, "8-12 Quintals",
            "N: 80, P: 40, K: 40 + 20 kg/ha Sulphur", "Two light irrigations: at rosette stage and siliqua formation",
            1, "https://images.unsplash.com/photo-1508746829417-e6f548d8d6ed?w=600",
            "Crucial winter oilseed crop requiring minimal water, responding vigorously to sulfur fertilization."
        ),
        (
            9, "Sugarcane", "Saccharum officinarum", "Cash Crop",
            json.dumps(["Deep Clay", "Loamy", "Clay Loam"]),
            6.0, 8.0, 22.0, 38.0, 1200.0, 2500.0, "High",
            json.dumps(["Kharif", "Rabi"]), 360, "350-450 Quintals (Biomass)",
            "N: 250-300, P: 100, K: 120 kg/ha + Micronutrients", "Frequent irrigation required (15-20 rounds); Drip fertigation recommended",
            0, "https://images.unsplash.com/photo-1593105544559-ecb03bf76f82?w=600",
            "Heavy feeder perennial industrial cash crop requiring perennial water access and deep well-drained soils."
        ),
        (
            10, "Groundnut (Peanut)", "Arachis hypogaea", "Oilseed",
            json.dumps(["Sandy Loam", "Loamy", "Red Sandy"]),
            6.0, 7.2, 22.0, 32.0, 500.0, 800.0, "Moderate",
            json.dumps(["Kharif", "Zaid"]), 115, "10-15 Quintals",
            "N: 20-25, P: 50-60, K: 40 + Gypsum at pegging stage", "Critical at pegging and pod formation; avoid standing water",
            1, "https://images.unsplash.com/photo-1567894340315-735d7c361db0?w=600",
            "Prized legume oilseed that demands friable porous sandy loam soils for easy peg penetration."
        ),
        (
            11, "Potato", "Solanum tuberosum", "Vegetable",
            json.dumps(["Sandy Loam", "Loamy", "Silt Loam"]),
            5.2, 6.8, 14.0, 24.0, 450.0, 700.0, "Moderate",
            json.dumps(["Rabi"]), 90, "100-140 Quintals",
            "N: 150, P: 80, K: 100 kg/ha + FYM 10 tons", "Frequent light irrigations every 7-10 days; stop 10 days before harvest",
            0, "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600",
            "High-yielding tuber vegetable demanding friable mildly acidic soils and cool night temperatures for tuberization."
        ),
        (
            12, "Tomato", "Solanum lycopersicum", "Vegetable",
            json.dumps(["Loamy", "Sandy Loam", "Clay Loam"]),
            6.0, 7.2, 18.0, 32.0, 400.0, 750.0, "Moderate",
            json.dumps(["Kharif", "Rabi", "Zaid"]), 120, "150-200 Quintals",
            "N: 120, P: 60, K: 60 kg/ha split + Boron & Calcium sprays", "Drip irrigation with fertigation; avoid wetting foliage",
            0, "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600",
            "High-value horticultural crop with year-round market demand, susceptible to waterlogging and frost."
        ),
        (
            13, "Green Gram (Moong)", "Vigna radiata", "Pulse",
            json.dumps(["Loamy", "Sandy Loam", "Clay Loam"]),
            6.2, 7.8, 24.0, 36.0, 350.0, 600.0, "Low",
            json.dumps(["Zaid", "Kharif"]), 65, "5-7 Quintals",
            "N: 20, P: 40, K: 20 kg/ha with Rhizobium", "1-2 light irrigations during summer / Zaid cultivation",
            1, "https://images.unsplash.com/photo-1543339308-43e59d6b73a6?w=600",
            "Short duration 60-day catch crop ideal for summer fallow windows and green manuring."
        ),
        (
            14, "Watermelon", "Citrullus lanatus", "Vegetable",
            json.dumps(["Sandy", "Sandy Loam", "Riverbed Loam"]),
            6.0, 7.5, 24.0, 38.0, 300.0, 600.0, "Moderate",
            json.dumps(["Zaid"]), 85, "120-180 Quintals",
            "N: 80, P: 50, K: 50 kg/ha", "Frequent light drip irrigations; avoid excess watering near fruit maturity",
            0, "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600",
            "Popular summer cash crop requiring warm sunshine, sandy soils, and managed irrigation."
        )
    ]

    cursor.executemany("""
    INSERT INTO crops (
        id, name, scientific_name, category, suitable_soil_types,
        min_ph, max_ph, min_temp, max_temp, min_rainfall, max_rainfall,
        water_requirement, suitable_seasons, growing_duration_days,
        expected_yield_per_acre, fertilizer_guideline, irrigation_guideline,
        drought_tolerant, image_url, description
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, crops_data)

    # 3. Crop Policies (Policy-Based Decision Rules)
    policies_data = [
        (
            1, "Kharif Clay Rice Policy (RULE 1)", "POL-001",
            json.dumps({"soil_type": "Clay", "water_availability": "High", "season": "Kharif"}),
            "RECOMMEND", json.dumps(["Rice (Paddy)"]), 35.0, 95,
            "Recommends Paddy when Clay soil with high water retention coincides with Kharif monsoon.",
            "Policy Rule 1 Triggered: Soil is Clay with High water availability in Kharif season, which is optimal for {crop}.",
            None, 1, 1
        ),
        (
            2, "Rabi Sandy Chickpea Policy (RULE 2)", "POL-002",
            json.dumps({"soil_type": "Sandy", "water_availability": "Low", "season": "Rabi"}),
            "RECOMMEND", json.dumps(["Chickpea (Gram)", "Mustard (Rapeseed)"]), 30.0, 90,
            "Prioritizes deep-rooted pulse crops like Chickpea in porous sandy soils under low water conditions in Rabi.",
            "Policy Rule 2 Triggered: In Sandy soil with Low water availability during Rabi, {crop} offers resilient drought-tolerant yield.",
            None, 1, 1
        ),
        (
            3, "Drought-Prone Moisture Stress Policy (RULE 3)", "POL-003",
            json.dumps({"water_availability": "Low", "rainfall": {"<": 500}}),
            "BOOST", json.dumps(["Pearl Millet (Bajra)", "Chickpea (Gram)", "Green Gram (Moong)", "Mustard (Rapeseed)"]), 28.0, 88,
            "Prioritizes drought-hardy crops and nutri-cereals when local rainfall is below 500mm.",
            "Policy Rule 3 Triggered: Rainfall deficit (<500mm) and Low water supply identified; drought-hardy {crop} is prioritized.",
            "Water stress risk detected. Prefer drought-tolerant cultivars and mulching.", 1, 1
        ),
        (
            4, "High Water Deficit Protection Policy (RULE 5)", "POL-004",
            json.dumps({"water_availability": "Low", "irrigation_type": "Rainfed"}),
            "PENALIZE", json.dumps(["Rice (Paddy)", "Sugarcane"]), -45.0, 92,
            "Severely penalizes water-thirsty crops when the farmer is reliant on rainfed low-water systems.",
            "Policy Rule 5 Triggered: Water deficit penalty applied because {crop} has high water requirement but water availability is Low/Rainfed.",
            "Critical warning: Planting {crop} under rainfed low water conditions poses extreme crop failure risk.", 1, 1
        ),
        (
            5, "Soil Acidity Warning & Guard (RULE 4A)", "POL-005",
            json.dumps({"ph": {"<": 5.5}}),
            "WARN", json.dumps(["ALL"]), -15.0, 85,
            "Flags soil acidity below pH 5.5, alerting that nutrient availability is locked.",
            "Soil Acidity Policy: Measured soil pH is below 5.5.",
            "Acidic soil warning: Soil pH is low (<5.5). Phosphorus fixation is high. Apply agricultural lime (1.5–2 t/ha) 3 weeks before sowing.", 1, 1
        ),
        (
            6, "Soil Alkalinity Warning & Guard (RULE 4B)", "POL-006",
            json.dumps({"ph": {">": 8.2}}),
            "WARN", json.dumps(["ALL"]), -15.0, 85,
            "Flags soil alkalinity above pH 8.2, recommending gypsum and micronutrient enrichment.",
            "Soil Alkalinity Policy: Soil pH exceeds 8.2.",
            "Alkaline soil warning: Soil pH > 8.2 causes Zinc and Iron chlorosis. Apply gypsum and FYM.", 1, 1
        ),
        (
            7, "Black Cotton Soil Specialization", "POL-007",
            json.dumps({"soil_type": "Black", "season": "Kharif"}),
            "BOOST", json.dumps(["Cotton", "Soybean"]), 25.0, 80,
            "Capitalizes on high clay-swelling moisture capacity of Black Vertisols for commercial Kharif crops.",
            "Vertisol Moisture Policy: Black soil exhibits superior moisture holding capacity for Kharif {crop}.",
            None, 1, 1
        ),
        (
            8, "Nitrogen Depletion Legume Enrichment", "POL-008",
            json.dumps({"nitrogen": {"<": 110}}),
            "BOOST", json.dumps(["Chickpea (Gram)", "Soybean", "Green Gram (Moong)", "Groundnut (Peanut)"]), 22.0, 78,
            "Favors leguminous crops that naturally replenish depleted soil nitrogen reserves via Rhizobial symbiosis.",
            "Nitrogen Restoration Policy: Low soil Nitrogen (<110 kg/ha) detected. Leguminous {crop} is boosted to fix atmospheric nitrogen.",
            "Soil Nitrogen is deficient. Apply starter dose of Nitrogen and seed inoculate with Rhizobium culture.", 1, 1
        ),
        (
            9, "Rabi Winter Cool Season Wheat Policy", "POL-009",
            json.dumps({"season": "Rabi", "temperature": {"between": [10.0, 24.0]}}),
            "BOOST", json.dumps(["Wheat", "Mustard (Rapeseed)", "Potato"]), 25.0, 75,
            "Boosts cool-weather staples when Rabi temperatures fall into the optimal 10°C–24°C range.",
            "Winter Agro-climate Policy: Optimal cool temperatures ({season}) accelerate tillering and vegetative growth in {crop}.",
            None, 1, 1
        ),
        (
            10, "Zaid Summer Micro-Irrigation Policy", "POL-010",
            json.dumps({"season": "Zaid", "irrigation_type": {"in": ["Drip", "Sprinkler", "Tube Well", "Canal"]}}),
            "BOOST", json.dumps(["Watermelon", "Green Gram (Moong)", "Maize (Corn)"]), 25.0, 72,
            "Encourages quick-maturing summer cash crops during the Zaid window when assured irrigation exists.",
            "Summer Zaid Policy: Assured irrigation enables lucrative short-duration summer cultivation of {crop}.",
            None, 1, 1
        ),
        (
            11, "Porous Sandy Loam Groundnut Affinity", "POL-011",
            json.dumps({"soil_type": {"in": ["Sandy Loam", "Sandy", "Red Sandy"]}, "season": "Kharif"}),
            "BOOST", json.dumps(["Groundnut (Peanut)"]), 24.0, 70,
            "Favors Groundnut in light loose soils that facilitate easy peg development and pod expansion.",
            "Friable Soil Policy: Loose sandy/loamy matrix enables smooth pegging and clean pod harvesting for {crop}.",
            None, 1, 1
        ),
        (
            12, "Extreme Thermal Stress Penalty", "POL-012",
            json.dumps({"temperature": {">": 40.0}}),
            "PENALIZE", json.dumps(["Wheat", "Potato", "Tomato"]), -35.0, 89,
            "Penalizes heat-sensitive crops when temperatures exceed 40°C.",
            "Thermal Stress Policy: High ambient temperature (>40°C) causes floral abortion and heat shock in {crop}.",
            "Extreme heat alert: Cultivating heat-sensitive crops during high heat leads to flower drop and poor seed setting.", 1, 1
        )
    ]

    cursor.executemany("""
    INSERT INTO crop_policies (
        id, policy_name, code, conditions_json, action_type, target_crop_names,
        score_modifier, priority, description, reason_template, warning_message,
        is_active, created_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, policies_data)

    # 4. Farmer Profiles
    farmer_profiles_data = [
        (
            1, 2, "Rameshwar Patel", "Gujarat", "Anand", "Vasad", 5.5, "Acres",
            "Loamy", 6.8, 145.0, 32.0, 190.0, 28.5, 820.0,
            "Moderate", "Drip", "Kharif", "Wheat"
        ),
        (
            2, 3, "Sunita Deshmukh", "Maharashtra", "Nagpur", "Kalmeshwar", 8.0, "Acres",
            "Black", 7.4, 120.0, 22.0, 240.0, 29.0, 950.0,
            "Moderate", "Tube Well", "Kharif", "Soybean"
        ),
        (
            3, 4, "Sardar Harpreet Singh", "Punjab", "Ludhiana", "Sahnewal", 12.0, "Acres",
            "Clay Loam", 7.1, 180.0, 42.0, 210.0, 16.5, 550.0,
            "High", "Canal", "Rabi", "Rice (Paddy)"
        ),
        (
            4, 2, "Rajesh Meena", "Rajasthan", "Kota", "Sangod", 4.0, "Acres",
            "Sandy", 7.6, 95.0, 18.0, 140.0, 18.0, 320.0,
            "Low", "Rainfed", "Rabi", "Pearl Millet (Bajra)"
        )
    ]

    cursor.executemany("""
    INSERT INTO farmer_profiles (
        id, user_id, farmer_name, state, district, village, land_area, land_unit,
        soil_type, soil_ph, nitrogen, phosphorus, potassium, avg_temperature,
        avg_rainfall, water_availability, irrigation_type, current_season, previous_crop
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, farmer_profiles_data)

    # 5. Soil Records
    soil_records_data = [
        (1, 1, 2, "Loamy", 6.8, 145.0, 32.0, 190.0, 0.65, "Moderate", "Loamy soil has balanced water drainage and retention. Supplement with vermicompost."),
        (2, 2, 3, "Black", 7.4, 120.0, 22.0, 240.0, 0.58, "Moderate", "High clay content; excellent for cotton. Apply deep tillage in summer."),
        (3, 3, 4, "Clay Loam", 7.1, 180.0, 42.0, 210.0, 0.72, "High", "Rich in available nutrients. Avoid excessive synthetic nitrogen application."),
        (4, 4, 2, "Sandy", 7.6, 95.0, 18.0, 140.0, 0.32, "Low", "Low organic matter and rapid leaching. Apply farmyard manure (FYM) regularly.")
    ]

    cursor.executemany("""
    INSERT INTO soil_records (
        id, farmer_profile_id, user_id, soil_type, ph, nitrogen, phosphorus,
        potassium, organic_carbon, fertility_status, improvement_tips
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, soil_records_data)

    # 6. Fertilizer Guidelines
    fert_data = [
        (1, 1, "Rice (Paddy)", 110.0, 50.0, 45.0,
         json.dumps(["Basal (50% N, 100% P, 75% K)", "Tillering (25% N)", "Panicle initiation (25% N, 25% K)"]),
         "Azospirillum & Blue-Green Algae (BGA), Sesbania green manuring",
         "Never apply nitrogen on dry soil; maintain light water sheet during urea broadcasting."),
        (2, 2, "Wheat", 120.0, 60.0, 40.0,
         json.dumps(["Basal (50% N, all P and K)", "First irrigation / CRI (25% N)", "Late jointing (25% N)"]),
         "VAM (Vesicular-Arbuscular Mycorrhiza) & Vermicompost (2 t/acre)",
         "Top-dress urea strictly before scheduled irrigation to ensure uptake."),
        (3, 3, "Chickpea (Gram)", 25.0, 50.0, 20.0,
         json.dumps(["Full basal at the time of sowing placed 5cm below seed level"]),
         "Rhizobium leguminosarum & PSB (Phosphate Solubilizing Bacteria)",
         "Excess nitrogen induces vegetative growth and delays flowering."),
        (4, 4, "Cotton", 130.0, 60.0, 60.0,
         json.dumps(["Basal (25% N, 100% P, 50% K)", "Squaring stage (50% N)", "Boll development (25% N, 50% K)"]),
         "Neem seed cake (200 kg/acre) & Cow dung slurry",
         "Foliar spray of 2% DAP or Potassium Nitrate during boll bursting prevents leaf reddening."),
        (5, 5, "Soybean", 30.0, 60.0, 40.0,
         json.dumps(["All basal at sowing"]),
         "Bradyrhizobium japonicum & Trichoderma seed treatment",
         "Incorporate 20 kg/acre sulfur for enhanced oil percentage."),
        (6, 6, "Maize (Corn)", 120.0, 60.0, 50.0,
         json.dumps(["Basal (33% N, all P & K)", "Knee-high stage (33% N)", "Tasseling stage (34% N)"]),
         "Enriched compost & Azotobacter",
         "Ensure soil moisture at top-dressing to prevent root burn."),
        (7, 7, "Pearl Millet (Bajra)", 70.0, 35.0, 20.0,
         json.dumps(["Basal (50% N, all P & K)", "30 days after sowing (50% N)"]),
         "Azospirillum seed treatment",
         "Avoid application if moisture is deficient in rainfed tracts."),
        (8, 8, "Mustard (Rapeseed)", 80.0, 40.0, 40.0,
         json.dumps(["Basal (50% N, all P & K + 25 kg Sulfur)", "Flowering stage (50% N)"]),
         "FYM 4 tons/acre + Sulfur bio-fertilizer",
         "Sulfur is non-negotiable for oil synthesis."),
        (9, 9, "Sugarcane", 280.0, 90.0, 120.0,
         json.dumps(["Basal (25% N, 100% P)", "45 days (25% N)", "90 days (25% N, 50% K)", "120 days earthing up (25% N, 50% K)"]),
         "Press mud cake (5 t/acre), Acetobacter diazotrophicus",
         "Split nitrogen into 4 phases to prevent leaching losses."),
        (10, 10, "Groundnut (Peanut)", 25.0, 50.0, 40.0,
         json.dumps(["Basal (all N, P, K)", "Pegging stage: 200 kg Gypsum/acre broadcasted around root zone"]),
         "Rhizobium + Phosphobacteria",
         "Gypsum application at 40-45 DAS is essential for pod shell hardening."),
        (11, 11, "Potato", 150.0, 80.0, 100.0,
         json.dumps(["Basal (50% N, all P, 50% K)", "Earthing-up at 30 days (50% N, 50% K)"]),
         "Well-rotted poultry manure or FYM (8 t/acre)",
         "Avoid Muriate of Potash near tuber formation; Sulfate of Potash improves starch quality."),
        (12, 12, "Tomato", 130.0, 70.0, 70.0,
         json.dumps(["Basal (40% N, 100% P, 40% K)", "Vegetative (30% N, 30% K)", "Fruit harvest (30% N, 30% K)"]),
         "Panchagavya foliar spray & Vermicompost",
         "Apply Calcium Nitrate to prevent blossom end rot."),
        (13, 13, "Green Gram (Moong)", 20.0, 40.0, 20.0,
         json.dumps(["All basal at the time of sowing"]),
         "Rhizobium phaseoli & PSB",
         "Low nitrogen requirement; excess urea leads to dense foliage without pods."),
        (14, 14, "Watermelon", 80.0, 50.0, 60.0,
         json.dumps(["Basal (40% N, all P, 40% K)", "Vine expansion (30% N, 30% K)", "Fruit set (30% N, 30% K)"]),
         "Humic acid soil drench & Vermicompost",
         "Stop heavy fertilizer application 15 days before harvest.")
    ]

    cursor.executemany("""
    INSERT INTO fertilizer_guidelines (
        id, crop_id, crop_name, baseline_n, baseline_p, baseline_k,
        application_stages, organic_alternatives, precautions
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, fert_data)

    # 7. Weather Records (Simulated realistic multi-state agro-meteorology)
    weather_data = [
        (1, "Punjab", "Ludhiana", "Rabi", 16.5, 45.0, 68.0, "Cool crisp winter with light morning mist and dry sunny afternoons.",
         json.dumps([{"day": "Day 1", "temp": 16.0, "rain": 0}, {"day": "Day 2", "temp": 17.0, "rain": 2}, {"day": "Day 3", "temp": 15.5, "rain": 0}]), 1),
        (2, "Gujarat", "Anand", "Kharif", 29.5, 820.0, 76.0, "Warm monsoon conditions with intermittent moderate showers.",
         json.dumps([{"day": "Day 1", "temp": 30.0, "rain": 14}, {"day": "Day 2", "temp": 28.5, "rain": 22}, {"day": "Day 3", "temp": 29.0, "rain": 8}]), 1),
        (3, "Maharashtra", "Nagpur", "Kharif", 30.2, 950.0, 80.0, "Humid and overcast monsoon climate with active monsoon trough.",
         json.dumps([{"day": "Day 1", "temp": 31.0, "rain": 18}, {"day": "Day 2", "temp": 29.5, "rain": 35}, {"day": "Day 3", "temp": 30.0, "rain": 12}]), 1),
        (4, "Rajasthan", "Kota", "Rabi", 19.0, 15.0, 48.0, "Dry clear sunny days with cool nights; low relative humidity.",
         json.dumps([{"day": "Day 1", "temp": 20.0, "rain": 0}, {"day": "Day 2", "temp": 19.5, "rain": 0}, {"day": "Day 3", "temp": 18.0, "rain": 0}]), 1),
        (5, "Uttar Pradesh", "Varanasi", "Kharif", 31.5, 890.0, 82.0, "Sub-tropical humid monsoon climate with fertile Gangetic plain moisture.",
         json.dumps([{"day": "Day 1", "temp": 32.0, "rain": 12}, {"day": "Day 2", "temp": 31.0, "rain": 16}, {"day": "Day 3", "temp": 30.5, "rain": 25}]), 1),
        (6, "Karnataka", "Dharwad", "Kharif", 26.5, 740.0, 72.0, "Moderate temperature with breezy Southwest monsoon rainfall.",
         json.dumps([{"day": "Day 1", "temp": 27.0, "rain": 8}, {"day": "Day 2", "temp": 26.0, "rain": 14}, {"day": "Day 3", "temp": 26.5, "rain": 5}]), 1)
    ]

    cursor.executemany("""
    INSERT INTO weather_records (
        id, state, district, season, avg_temperature, avg_rainfall, humidity,
        conditions_summary, forecast_json, is_simulated
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, weather_data)

    # 8. Seed initial sample recommendation history
    rec_sample = (
        1, 2, 1, 6, "Maize (Corn)", 91.5,
        "Loamy (Optimal)", "Moderate (Adequate)", 110, "Kharif",
        json.dumps([
            {"crop_name": "Soybean", "score": 87.0, "category": "Oilseed"},
            {"crop_name": "Tomato", "score": 82.5, "category": "Vegetable"},
            {"crop_name": "Groundnut (Peanut)", "score": 79.0, "category": "Oilseed"}
        ]),
        json.dumps([
            {"code": "POL-009", "name": "Winter Agro-climate Policy", "impact": 25.0, "reason": "Agro-climate match for Kharif season"}
        ]),
        json.dumps(["Ensure proper earthing up at knee-high stage to prevent lodging."]),
        json.dumps({"baseline_n": 120, "baseline_p": 60, "baseline_k": 50, "stage": "3 split applications"}),
        json.dumps({"method": "Drip/Furrow", "frequency": "Every 7-10 days"}),
        "Maize emerged as the highest scoring crop for Anand loamy soil in Kharif season."
    )
    cursor.execute("""
    INSERT INTO crop_recommendations (
        id, user_id, farmer_profile_id, best_crop_id, best_crop_name, suitability_score,
        soil_compatibility, water_compatibility, growing_duration, suitable_season,
        alternatives_json, triggered_rules_json, warnings_json, fertilizer_advice_json,
        irrigation_advice_json, explanation
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, rec_sample)

    cursor.execute("""
    INSERT INTO recommendation_history (
        recommendation_id, user_id, action_taken, notes
    ) VALUES (1, 2, 'Generated & Reviewed', 'Farmer Rameshwar Patel reviewed Kharif Maize recommendation.')
    """)

    conn.commit()
    conn.close()
    print("Database seeded with comprehensive agricultural data and decision policies.")

if __name__ == "__main__":
    seed_database()
