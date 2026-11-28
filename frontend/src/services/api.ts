import {
  User,
  FarmerProfile,
  Crop,
  Policy,
  RecommendationResponse,
  SoilAnalysis,
  WeatherRecord
} from '../types';

const BASE_URL = '/api';

function getHeaders(): HeadersInit {
  const token = localStorage.getItem('cropwise_token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `HTTP error! Status: ${res.status}`);
  }
  return data;
}

export const api = {
  // Auth
  async login(username: string, password: string):Promise<{ token: string; user: User; message: string }> {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    return handleResponse(res);
  },

  async register(userData: any): Promise<{ token: string; user: User; message: string }> {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    return handleResponse(res);
  },

  async getCurrentUser(): Promise<{ user: User }> {
    const res = await fetch(`${BASE_URL}/auth/me`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Farmer Profiles
  async getFarmerProfiles(): Promise<FarmerProfile[]> {
    const res = await fetch(`${BASE_URL}/farmer/profiles`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async getFarmerProfile(id: number): Promise<FarmerProfile> {
    const res = await fetch(`${BASE_URL}/farmer/profiles/${id}`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async saveFarmerProfile(profile: Partial<FarmerProfile>): Promise<{ message: string; id: number }> {
    const res = await fetch(`${BASE_URL}/farmer/profiles`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(profile),
    });
    return handleResponse(res);
  },

  // Crops
  async getCrops(): Promise<Crop[]> {
    const res = await fetch(`${BASE_URL}/crops`);
    return handleResponse(res);
  },

  async getCropDetail(id: number): Promise<Crop & { fertilizer_guideline_data?: any }> {
    const res = await fetch(`${BASE_URL}/crops/${id}`);
    return handleResponse(res);
  },

  // Recommendation Engine
  async evaluateRecommendation(profileData: any): Promise<RecommendationResponse> {
    const res = await fetch(`${BASE_URL}/recommendations/evaluate`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(profileData),
    });
    return handleResponse(res);
  },

  async getRecommendationHistory(): Promise<any[]> {
    const res = await fetch(`${BASE_URL}/recommendations/history`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async getRecommendation(id: number): Promise<any> {
    const res = await fetch(`${BASE_URL}/recommendations/${id}`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Policies (Admin)
  async getPolicies(): Promise<Policy[]> {
    const res = await fetch(`${BASE_URL}/policies`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async createPolicy(policyData: any): Promise<{ message: string; id: number }> {
    const res = await fetch(`${BASE_URL}/policies`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(policyData),
    });
    return handleResponse(res);
  },

  async updatePolicy(id: number, policyData: any): Promise<{ message: string }> {
    const res = await fetch(`${BASE_URL}/policies/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(policyData),
    });
    return handleResponse(res);
  },

  async togglePolicy(id: number): Promise<{ message: string; is_active: number }> {
    const res = await fetch(`${BASE_URL}/policies/${id}/toggle`, {
      method: 'PATCH',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async deletePolicy(id: number): Promise<{ message: string }> {
    const res = await fetch(`${BASE_URL}/policies/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Soil
  async analyzeSoil(soilData: any): Promise<SoilAnalysis> {
    const res = await fetch(`${BASE_URL}/soil/analyze`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(soilData),
    });
    return handleResponse(res);
  },

  async getSoilRecords(): Promise<any[]> {
    const res = await fetch(`${BASE_URL}/soil/records`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Weather
  async getWeather(state?: string, district?: string): Promise<WeatherRecord[]> {
    const params = new URLSearchParams();
    if (state) params.append('state', state);
    if (district) params.append('district', district);
    const res = await fetch(`${BASE_URL}/weather?${params.toString()}`);
    return handleResponse(res);
  },

  // Fertilizer
  async getFertilizerGuidelines(): Promise<any[]> {
    const res = await fetch(`${BASE_URL}/fertilizer/guidelines`);
    return handleResponse(res);
  },

  async calculateFertilizer(calcData: any): Promise<any> {
    const res = await fetch(`${BASE_URL}/fertilizer/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(calcData),
    });
    return handleResponse(res);
  },

  // Analytics
  async getAnalyticsOverview(): Promise<any> {
    const res = await fetch(`${BASE_URL}/analytics/overview`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  }
};
