import sqlite3
import json
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "cropwise.db")

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()

    # 1. Users table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'farmer', -- 'farmer' or 'admin'
        full_name TEXT NOT NULL,
        phone TEXT,
        state TEXT,
        district TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # 2. Farmer Profiles
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS farmer_profiles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        farmer_name TEXT NOT NULL,
        state TEXT NOT NULL,
        district TEXT NOT NULL,
        village TEXT NOT NULL,
        land_area REAL NOT NULL,
        land_unit TEXT DEFAULT 'Acres',
        soil_type TEXT NOT NULL,
        soil_ph REAL NOT NULL,
        nitrogen REAL NOT NULL,
        phosphorus REAL NOT NULL,
        potassium REAL NOT NULL,
        avg_temperature REAL NOT NULL,
        avg_rainfall REAL NOT NULL,
        water_availability TEXT NOT NULL, -- 'High', 'Moderate', 'Low'
        irrigation_type TEXT NOT NULL, -- 'Canal', 'Tube Well', 'Drip', 'Sprinkler', 'Rainfed'
        current_season TEXT NOT NULL, -- 'Kharif', 'Rabi', 'Zaid'
        previous_crop TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
    )
    """)

    # 3. Soil Records
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS soil_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        farmer_profile_id INTEGER,
        user_id INTEGER,
        soil_type TEXT NOT NULL,
        ph REAL NOT NULL,
        nitrogen REAL NOT NULL,
        phosphorus REAL NOT NULL,
        potassium REAL NOT NULL,
        organic_carbon REAL DEFAULT 0.5,
        fertility_status TEXT, -- 'High', 'Medium', 'Low'
        improvement_tips TEXT,
        recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (farmer_profile_id) REFERENCES farmer_profiles (id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
    """)

    # 4. Crops
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS crops (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        scientific_name TEXT,
        category TEXT NOT NULL, -- 'Cereal', 'Pulse', 'Oilseed', 'Cash Crop', 'Vegetable'
        suitable_soil_types TEXT NOT NULL, -- JSON array e.g. ["Clay", "Loamy"]
        min_ph REAL NOT NULL,
        max_ph REAL NOT NULL,
        min_temp REAL NOT NULL,
        max_temp REAL NOT NULL,
        min_rainfall REAL NOT NULL,
        max_rainfall REAL NOT NULL,
        water_requirement TEXT NOT NULL, -- 'High', 'Moderate', 'Low'
        suitable_seasons TEXT NOT NULL, -- JSON array e.g. ["Kharif"]
        growing_duration_days INTEGER NOT NULL,
        expected_yield_per_acre TEXT,
        fertilizer_guideline TEXT,
        irrigation_guideline TEXT,
        drought_tolerant INTEGER DEFAULT 0, -- 1 if tolerant
        image_url TEXT,
        description TEXT
    )
    """)

    # 5. Crop Policies (Policy-Based Decision Engine rules)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS crop_policies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        policy_name TEXT NOT NULL,
        code TEXT UNIQUE NOT NULL,
        conditions_json TEXT NOT NULL, -- structured condition criteria
        action_type TEXT NOT NULL, -- 'RECOMMEND', 'BOOST', 'PENALIZE', 'REJECT', 'WARN'
        target_crop_names TEXT NOT NULL, -- JSON array of crop names or ["ALL"]
        score_modifier REAL NOT NULL DEFAULT 0, -- score change e.g. +30, -40
        priority INTEGER NOT NULL DEFAULT 50, -- 1-100, evaluated high to low
        description TEXT NOT NULL,
        reason_template TEXT NOT NULL,
        warning_message TEXT,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_by INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
    )
    """)

    # 6. Crop Recommendations
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS crop_recommendations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        farmer_profile_id INTEGER,
        best_crop_id INTEGER,
        best_crop_name TEXT NOT NULL,
        suitability_score REAL NOT NULL,
        soil_compatibility TEXT,
        water_compatibility TEXT,
        growing_duration INTEGER,
        suitable_season TEXT,
        alternatives_json TEXT, -- JSON array of alternate crops with scores
        triggered_rules_json TEXT, -- JSON array of policy rules that matched
        warnings_json TEXT, -- JSON array of alerts
        fertilizer_advice_json TEXT,
        irrigation_advice_json TEXT,
        explanation TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL,
        FOREIGN KEY (farmer_profile_id) REFERENCES farmer_profiles (id) ON DELETE SET NULL,
        FOREIGN KEY (best_crop_id) REFERENCES crops (id) ON DELETE SET NULL
    )
    """)

    # 7. Weather Records
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS weather_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        state TEXT NOT NULL,
        district TEXT NOT NULL,
        season TEXT NOT NULL,
        avg_temperature REAL NOT NULL,
        avg_rainfall REAL NOT NULL,
        humidity REAL NOT NULL,
        conditions_summary TEXT,
        forecast_json TEXT,
        is_simulated INTEGER DEFAULT 1,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # 8. Fertilizer Guidelines
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS fertilizer_guidelines (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        crop_id INTEGER,
        crop_name TEXT NOT NULL,
        baseline_n REAL NOT NULL, -- kg/acre
        baseline_p REAL NOT NULL,
        baseline_k REAL NOT NULL,
        application_stages TEXT, -- JSON array of stages
        organic_alternatives TEXT,
        precautions TEXT,
        FOREIGN KEY (crop_id) REFERENCES crops (id) ON DELETE CASCADE
    )
    """)

    # 9. Recommendation History / Execution Audit
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS recommendation_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        recommendation_id INTEGER,
        user_id INTEGER,
        action_taken TEXT NOT NULL,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (recommendation_id) REFERENCES crop_recommendations (id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
    )
    """)

    conn.commit()
    conn.close()

if __name__ == "__main__":
    init_db()
    print("Database schema initialized successfully.")
