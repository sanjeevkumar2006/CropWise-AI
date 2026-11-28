# 🌱 CropWise AI – Policy-Based Crop Decision Support System

CropWise AI is an agricultural decision-support web application that empowers farmers, agronomists, and agricultural students to make intelligent, scientific crop-selection decisions. It leverages a rule-based expert decision engine driven by configurable IF-THEN policies, soil physico-chemical conditions, agro-meteorological metrics, and irrigation availability.

---

## 🌟 Key Features

1. **Policy-Based Crop Recommendation Engine**:
   - Implements an IF-THEN expert rule evaluation system in Python Flask.
   - Evaluates soil texture, pH, NPK, seasonal window, temperature, rainfall, and water availability.
   - Ranks crops with a **Suitability Score (0–100)**.
   - Displays a transparent **Policy Execution Trace** showing every rule triggered, priority, score impact, and agronomic justification.
   - Clearly flags warnings (e.g. monoculture risk, soil acidity/alkalinity lockup, moisture stress).

2. **Policy Management Module (Admin Console)**:
   - Complete CRUD interface for agricultural policies.
   - Add new policies with custom JSON condition rules, priority (1–100), action types (`RECOMMEND`, `BOOST`, `PENALIZE`, `REJECT`, `WARN`), and score modifiers.
   - One-click policy toggle (active/inactive) and deletion with confirmation dialog.

3. **Farmer & Soil Profile Configuration**:
   - Collects farmer name, parcel location (State, District, Village), land area (Acres/Hectares).
   - Soil parameters: Texture, pH slider, Nitrogen (N), Phosphorus (P), Potassium (K).
   - Agro-climatic data: Average temperature, rainfall, water availability, irrigation system, current season, previous crop.
   - Includes **Instant Demo Presets** (e.g., Gujarat Clay/Kharif, Punjab Clay Loam/Rabi, Rajasthan Sandy/Rabi).

4. **Soil Health & Fertility Diagnostic**:
   - Visual pH spectrum gauge (Acidic, Neutral, Alkaline zones).
   - NPK macronutrient bar charts compared against regional agricultural benchmarks.
   - Tailored soil amendment recommendations (agricultural lime, gypsum, organic carbon additions).

5. **Weather & Seasonal Cropping Matrix**:
   - Regional agro-meteorological data for Punjab, Gujarat, Maharashtra, Rajasthan, UP, Karnataka.
   - 3-day short-term micro-climatic outlook.
   - Reference guide for **Kharif (Monsoon)**, **Rabi (Winter)**, and **Zaid (Summer)** cropping windows.

6. **Fertilizer & Irrigation Advisor**:
   - Commercial fertilizer bag calculator: Converts soil NPK deficit into 50kg bags of **Urea (46% N)**, **DAP (18-46-0)**, and **MOP (60% K₂O)** for the farmer's specific acreage.
   - Growth stage split-application schedules and bio-fertilizer recommendations (Rhizobium, Azotobacter, PSB, FYM).

7. **Decision Analytics & Audit Reports**:
   - Frequency distribution of top recommended crops.
   - Regional soil fertility status charts.
   - Full historical audit log of generated recommendations.
   - One-click printable PDF report generation.

8. **Role-Based User Management**:
   - Secure token-based authentication (Farmer vs Administrator).
   - Farmers access their personal parcel profiles and tailored recommendations.
   - Administrators manage decision policies, crops, and system-wide audits.
   - Includes 1-click **"Demo Farmer"** and **"Demo Admin"** quick login buttons.

---

## 🛠️ Technology Stack

- **Frontend**: React 19 with TypeScript, Tailwind CSS v4, Lucide React icons
- **Data Visualizations**: Recharts
- **Backend**: Python Flask with Flask-CORS and PyJWT
- **Database**: SQLite (structured with foreign keys and index-ready schemas for future PostgreSQL/Supabase migration)
- **Decision Engine**: Custom Rule-Based Expert System (IF-THEN condition evaluator with priority scoring)

---

## 🔑 Demo Credentials

| Role | Username | Password | Purpose |
|---|---|---|---|
| **Farmer** | `ramesh` | `farmer123` | Farm profiling, crop recommendation, fertilizer calculation |
| **Administrator** | `admin` | `admin123` | Full access + Policy Management CRUD & rule tuning |

*You can also click the **"Demo Farmer"** or **"Demo Admin"** buttons on the sign-in screen to log in immediately.*

---

## 🚀 Getting Started

### 1. Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 2. Backend Setup
```bash
# Navigate to project root
cd "c:\Users\HP\Desktop\policy based"

# Install Python dependencies
pip install flask flask-cors pyjwt reportlab

# Initialize and seed database
python backend\seed.py

# Start Flask backend server
python backend\app.py
```
The Flask API runs at `http://127.0.0.1:5000`.

### 3. Frontend Setup
```bash
# Navigate to frontend folder
cd frontend

# Install npm packages
npm install

# Start Vite development server
npm run dev
```
The application will be accessible at `http://localhost:5173`.

---

## 📐 Database Schema Overview

1. `users`: Stores user identity, hashed credentials, and role (`farmer` or `admin`).
2. `farmer_profiles`: Detailed parcel data, soil characteristics, water availability, and cropping history.
3. `soil_records`: Time-series soil tests and fertility ratings.
4. `crops`: Agricultural taxonomy, temperature/rainfall limits, optimal pH range, duration, water demand, and imagery.
5. `crop_policies`: Dynamic IF-THEN rules with JSON conditions, action types, priority (1-100), and score modifiers.
6. `crop_recommendations`: Output evaluations, suitability scores, alternatives, and triggered rule snapshots.
7. `weather_records`: Regional climate conditions, rainfall, temperature, and forecasts.
8. `fertilizer_guidelines`: Baseline NPK guidelines and growth-stage application split.
9. `recommendation_history`: Audit trail for all recommendation runs.

---

## 📜 Example Agronomic Policies in the Engine

- **RULE 1 (POL-001)**: `IF soil = Clay AND water = High AND season = Kharif THEN recommend Rice (Paddy) [+35 points, Priority 95]`
- **RULE 2 (POL-002)**: `IF soil = Sandy AND water = Low AND season = Rabi THEN recommend Chickpea (Gram) [+30 points, Priority 90]`
- **RULE 3 (POL-003)**: `IF water = Low AND rainfall < 500mm THEN boost Drought-Tolerant Nutri-Cereals (Bajra, Chickpea, Mustard) [+28 points, Priority 88]`
- **RULE 4 (POL-004)**: `IF water = Low AND irrigation = Rainfed THEN penalize High-Water Crops (Rice, Sugarcane) [-45 points, Priority 92]`
- **RULE 5 (POL-005/006)**: `IF soil pH < 5.5 OR pH > 8.2 THEN trigger Soil Amendment Warning & Micronutrient lockup alert [-15 points, Priority 85]`
- **RULE 6 (POL-007)**: `IF soil = Black AND season = Kharif THEN boost Cotton & Soybean [+25 points, Priority 80]`
- **RULE 7 (POL-008)**: `IF Nitrogen < 110 kg/ha THEN boost Legumes (Chickpea, Soybean, Moong) for nitrogen fixation [+22 points, Priority 78]`

---

## ⚠️ Academic & Agronomic Disclaimer
Suitability scores generated by CropWise AI are rule-based expert estimations derived from standard agronomic models and configured policies. They are designed for educational and decision-support purposes and do not guarantee financial yields or market profits. Always consult local agricultural extension officers or Krishi Vigyan Kendra (KVK) soil testing centers prior to commercial field operations.
