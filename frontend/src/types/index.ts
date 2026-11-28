export interface User {
  id: number;
  username: string;
  email: string;
  role: 'farmer' | 'admin';
  full_name: string;
  phone?: string;
  state?: string;
  district?: string;
  created_at?: string;
}

export interface FarmerProfile {
  id?: number;
  user_id?: number;
  farmer_name: string;
  state: string;
  district: string;
  village: string;
  land_area: number;
  land_unit: string;
  soil_type: string;
  soil_ph: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  avg_temperature: number;
  avg_rainfall: number;
  water_availability: string; // 'High' | 'Moderate' | 'Low'
  irrigation_type: string;    // 'Canal' | 'Tube Well' | 'Drip' | 'Sprinkler' | 'Rainfed'
  current_season: string;     // 'Kharif' | 'Rabi' | 'Zaid'
  previous_crop: string;
  created_at?: string;
  updated_at?: string;
}

export interface Crop {
  id: number;
  name: string;
  scientific_name: string;
  category: string;
  suitable_soil_types: string[];
  min_ph: number;
  max_ph: number;
  min_temp: number;
  max_temp: number;
  min_rainfall: number;
  max_rainfall: number;
  water_requirement: string;
  suitable_seasons: string[];
  growing_duration_days: number;
  expected_yield_per_acre: string;
  fertilizer_guideline: string;
  irrigation_guideline: string;
  drought_tolerant: number;
  image_url: string;
  description: string;
}

export interface TriggeredRule {
  rule_id: number;
  code: string;
  name: string;
  priority: number;
  action: string;
  impact: number;
  reason: string;
}

export interface EvaluatedCrop {
  crop_id: number;
  crop_name: string;
  scientific_name: string;
  category: string;
  score: number;
  is_rejected: boolean;
  rejection_reason: string;
  soil_compatibility: string;
  water_compatibility: string;
  growing_duration: number;
  expected_yield: string;
  suitable_seasons: string[];
  image_url: string;
  description: string;
  reasons: string[];
  warnings: string[];
  triggered_rules: TriggeredRule[];
  fertilizer_advice: any;
  irrigation_advice: any;
}

export interface SoilAnalysis {
  ph: number;
  ph_status: string;
  nitrogen: number;
  nitrogen_status: string;
  phosphorus: number;
  phosphorus_status: string;
  potassium: number;
  potassium_status: string;
  soil_type: string;
  fertility_status: string;
  improvement_suggestions: string[];
}

export interface RecommendationResponse {
  recommendation_id?: number;
  best_crop: EvaluatedCrop | null;
  alternatives: EvaluatedCrop[];
  rejected_crops: EvaluatedCrop[];
  all_ranked_crops: EvaluatedCrop[];
  global_triggered_rules: TriggeredRule[];
  soil_analysis: SoilAnalysis;
  explanation: string;
  disclaimer: string;
}

export interface Policy {
  id: number;
  policy_name: string;
  code: string;
  conditions: any;
  action_type: 'RECOMMEND' | 'BOOST' | 'PENALIZE' | 'REJECT' | 'WARN';
  target_crop_names: string[];
  score_modifier: number;
  priority: number;
  description: string;
  reason_template: string;
  warning_message?: string;
  is_active: number | boolean;
  created_by?: number;
  created_at?: string;
}

export interface WeatherRecord {
  id: number;
  state: string;
  district: string;
  season: string;
  avg_temperature: number;
  avg_rainfall: number;
  humidity: number;
  conditions_summary: string;
  forecast: Array<{ day: string; temp: number; rain: number }>;
  is_simulated: number;
}
