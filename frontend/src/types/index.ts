export type Language = 'en' | 'te';

export interface Farm {
  id: number;
  farmer_name: string;
  phone?: string;
  preferred_language: Language;
  farm_name: string;
  village: string;
  district: string;
  state: string;
  latitude: number;
  longitude: number;
  total_area_acres: number;
  soil_type: string;
  irrigation_type: string;
  created_at: string;
}

export interface Crop {
  id: number;
  farm_id: number;
  crop_name: string;
  variety?: string;
  field_name: string;
  area_acres: number;
  planting_date: string;
  growth_stage: string;
  health_status: 'Healthy' | 'At Risk' | 'Diseased' | 'Recovering';
  soil_moisture_level?: string;
  notes?: string;
  created_at: string;
}

export interface AlternativePossibility {
  name: string;
  probability_level: string;
  distinguishing_factors: string;
}

export interface ScientificTreatment {
  active_ingredient: string;
  treatment_type: string;
  suitability_reason: string;
  application_precautions: string[];
  safety_requirements: string[];
  crop_restrictions: string;
  verified_sources: string[];
  disclaimer: string;
}

export interface RecoveryPlan {
  today?: string[];
  day_3?: string[];
  day_7?: string[];
  day_14?: string[];
}

export interface CitationItem {
  source_title: string;
  organization: string;
  section: string;
  reference_url?: string;
}

export interface EvidenceReasoning {
  what_was_observed?: string;
  probable_problem?: string;
  why_recommended?: string;
  what_farmer_should_do?: string;
  what_farmer_should_avoid?: string;
  expected_outcome?: string;
  remaining_uncertainty?: string;
}

export interface Observation {
  id: number;
  crop_id?: number;
  image_url?: string;
  crop_identified: string;
  growth_stage?: string;
  affected_plant_part: string;
  disease_name: string;
  scientific_name?: string;
  alternative_possibilities: AlternativePossibility[];
  confidence_score: number;
  confidence_label: string;
  severity_level: 'Low' | 'Moderate' | 'High' | 'Critical';
  symptoms_observed: string[];
  probable_cause?: string;
  diagnosis_type: 'AI_IMAGE_OBSERVATION' | 'PROBABLE_DIAGNOSIS' | 'CONFIRMED_DIAGNOSIS';
  immediate_actions: string[];
  organic_methods: string[];
  scientific_treatment: ScientificTreatment;
  prevention_methods: string[];
  recovery_plan: RecoveryPlan;
  evidence_reasoning: EvidenceReasoning;
  citations: CitationItem[];
  weather_context?: any;
  risk_assessment?: any;
  is_demo_mode: boolean;
  notes?: string;
  created_at: string;
}

export interface CurrentWeather {
  temperature_c: number;
  humidity_percent: number;
  rainfall_mm: number;
  wind_speed_kmh: number;
  weather_code: number;
  weather_description: string;
  is_day: boolean;
  timestamp: string;
}

export interface DailyForecast {
  date: string;
  max_temp_c: number;
  min_temp_c: number;
  precipitation_sum_mm: number;
  precipitation_probability_percent: number;
  weather_code: number;
  weather_description: string;
  wind_speed_max_kmh: number;
}

export interface WeatherAdvisory {
  advisory_type: string;
  severity: 'Info' | 'Warning' | 'Alert';
  message: string;
  action_suggested: string;
}

export interface WeatherData {
  location_name: string;
  latitude: number;
  longitude: number;
  current: CurrentWeather;
  forecast: DailyForecast[];
  advisories: WeatherAdvisory[];
  source: string;
  timestamp: string;
}

export interface RiskFactor {
  name: string;
  level: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  score: number;
  observation: string;
  action: string;
}

export interface CropRiskData {
  overall_risk_level: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  overall_risk_score: number;
  disease_risk: RiskFactor;
  pest_risk: RiskFactor;
  weather_risk: RiskFactor;
  water_stress_risk: RiskFactor;
  nutrient_stress_risk: RiskFactor;
  explanation: string;
  supporting_observations: string[];
  confidence_level: string;
  data_source: string;
  timestamp: string;
}

export interface TaskItem {
  id: number;
  crop_id?: number;
  observation_id?: number;
  title: string;
  description?: string;
  category: string;
  due_date: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  is_completed: boolean;
  completed_at?: string;
  created_at: string;
}

export interface ExpenseItem {
  id: number;
  crop_id?: number;
  category: string;
  item_name: string;
  quantity?: string;
  cost: number;
  expense_date: string;
  notes?: string;
  created_at: string;
}

export interface ReportItem {
  id: number;
  observation_id: number;
  report_number: string;
  title: string;
  file_path: string;
  download_url: string;
  created_at: string;
}
