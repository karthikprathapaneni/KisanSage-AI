from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field, ConfigDict, model_validator
import datetime

# --- Image Quality ---
class ImageQualityCheckOut(BaseModel):
    is_usable: bool
    blur_score: float
    brightness_score: float
    resolution: str
    message: str
    suggestions: List[str] = []

# --- Farm & Crop ---
class FarmBase(BaseModel):
    farmer_name: str
    phone: Optional[str] = None
    preferred_language: str = "te"
    farm_name: str
    village: str = "Amaravati"
    district: str = "Guntur"
    state: str = "Andhra Pradesh"
    latitude: float = 16.5062
    longitude: float = 80.6480
    total_area_acres: float = 5.0
    soil_type: str = "Red Sandy Loam"
    irrigation_type: str = "Drip / Borewell"

class FarmCreate(FarmBase):
    pass

class FarmOut(FarmBase):
    id: int
    created_at: datetime.datetime
    model_config = ConfigDict(from_attributes=True)

class CropBase(BaseModel):
    crop_name: str
    variety: Optional[str] = None
    field_name: str
    area_acres: float = 2.0
    planting_date: datetime.date = Field(default_factory=datetime.date.today)
    growth_stage: str = "Vegetative"
    health_status: str = "Healthy"
    soil_moisture_level: Optional[str] = "Optimal"
    notes: Optional[str] = None

class CropCreate(CropBase):
    farm_id: int

class CropOut(CropBase):
    id: int
    farm_id: int
    created_at: datetime.datetime
    model_config = ConfigDict(from_attributes=True)

# --- Analysis & Diagnosis ---
class AlternativePossibility(BaseModel):
    name: str
    probability_level: str  # Low, Moderate
    distinguishing_factors: str

class ScientificTreatmentDetail(BaseModel):
    active_ingredient: str = ""
    treatment_type: str = ""  # Fungicide, Insecticide, Bactericide, Micronutrient
    suitability_reason: str = ""
    application_precautions: List[str] = []
    safety_requirements: List[str] = []
    crop_restrictions: str = ""
    verified_sources: List[str] = []
    disclaimer: str = "Follow label instructions strictly. Consult local Agricultural Extension Officer (AEO) before purchase."

class RecoveryPeriod(BaseModel):
    period: str
    title: str
    actions: List[str]

class EvidenceItem(BaseModel):
    question: str
    answer: str

class CitationItem(BaseModel):
    source_title: str
    organization: str
    section: str
    reference_url: Optional[str] = None

class CropAnalysisResult(BaseModel):
    crop_identified: Optional[str] = None
    crop_type: Optional[str] = None
    growth_stage: Optional[str] = None
    affected_plant_part: str = "Leaf"
    plant_part: Optional[str] = "Leaf"
    disease_name: str
    scientific_name: Optional[str] = None
    alternative_possibilities: List[AlternativePossibility] = []
    confidence_score: float = 0.85
    confidence_label: str = "Estimate"  # High, Moderate, Low / Estimate
    severity_level: str = "Moderate"  # Low, Moderate, High, Critical
    symptoms_observed: List[str] = []
    probable_cause: Optional[str] = None
    diagnosis_type: str = "PROBABLE_DIAGNOSIS"  # AI_IMAGE_OBSERVATION, PROBABLE_DIAGNOSIS, CONFIRMED_DIAGNOSIS
    immediate_actions: List[str] = []
    organic_methods: List[str] = []
    scientific_treatment: Optional[ScientificTreatmentDetail] = None
    prevention_methods: List[str] = []
    recovery_plan: Dict[str, Any] = {}
    evidence_reasoning: Dict[str, Any] = {}
    citations: List[CitationItem] = []
    weather_context: Optional[Dict[str, Any]] = None
    risk_assessment: Optional[Dict[str, Any]] = None
    is_demo_mode: bool = False
    notes: Optional[str] = None
    disclaimer: str = "KisanSage AI provides decision-support information and does not replace professional agricultural diagnosis or official pesticide-label instructions."

    @model_validator(mode='after')
    def sync_crop_fields(self):
        if not self.crop_identified and self.crop_type:
            self.crop_identified = self.crop_type
        elif not self.crop_type and self.crop_identified:
            self.crop_type = self.crop_identified
            
        if not self.affected_plant_part and self.plant_part:
            self.affected_plant_part = self.plant_part
        elif not self.plant_part and self.affected_plant_part:
            self.plant_part = self.affected_plant_part
        return self

class ObservationOut(CropAnalysisResult):
    id: int
    crop_id: Optional[int] = None
    image_url: Optional[str] = None
    created_at: datetime.datetime
    model_config = ConfigDict(from_attributes=True)

# --- Weather ---
class CurrentWeather(BaseModel):
    temperature_c: float
    humidity_percent: int
    rainfall_mm: float
    wind_speed_kmh: float
    weather_code: int
    weather_description: str
    is_day: bool
    timestamp: str

class DailyForecast(BaseModel):
    date: str
    max_temp_c: float
    min_temp_c: float
    precipitation_sum_mm: float
    precipitation_probability_percent: int
    weather_code: int
    weather_description: str
    wind_speed_max_kmh: float

class WeatherAdvisory(BaseModel):
    advisory_type: str  # Spraying, Irrigation, DiseaseRisk, Harvest
    severity: str  # Info, Warning, Alert
    message: str
    action_suggested: str

class WeatherDataResponse(BaseModel):
    location_name: str
    latitude: float
    longitude: float
    current: CurrentWeather
    forecast: List[DailyForecast]
    advisories: List[WeatherAdvisory]
    source: str = "Open-Meteo API (WMO Standards)"
    timestamp: str

# --- Risk Intelligence ---
class RiskFactor(BaseModel):
    name: str
    level: str  # LOW, MODERATE, HIGH, CRITICAL
    score: int  # 0 to 100
    observation: str
    action: str

class CropRiskResponse(BaseModel):
    overall_risk_level: str  # LOW, MODERATE, HIGH, CRITICAL
    overall_risk_score: int  # 0 to 100
    disease_risk: RiskFactor
    pest_risk: RiskFactor
    weather_risk: RiskFactor
    water_stress_risk: RiskFactor
    nutrient_stress_risk: RiskFactor
    explanation: str
    supporting_observations: List[str]
    confidence_level: str
    data_source: str
    timestamp: str

# --- Chat & Assistant ---
class ChatMessageRequest(BaseModel):
    message: str
    language: str = "te"  # "te" or "en"
    crop_id: Optional[int] = None
    observation_id: Optional[int] = None
    conversation_history: List[Dict[str, str]] = []

class ChatMessageResponse(BaseModel):
    reply: str
    simplified_reply: str
    language: str
    audio_text: str
    citations: List[CitationItem] = []
    context_used: Dict[str, Any] = {}

# --- Tasks ---
class TaskCreate(BaseModel):
    crop_id: Optional[int] = None
    observation_id: Optional[int] = None
    title: str
    description: Optional[str] = None
    category: str = "Crop Inspection"
    due_date: datetime.date = Field(default_factory=datetime.date.today)
    priority: str = "Medium"

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    due_date: Optional[datetime.date] = None
    priority: Optional[str] = None
    is_completed: Optional[bool] = None

class TaskOut(BaseModel):
    id: int
    crop_id: Optional[int]
    observation_id: Optional[int]
    title: str
    description: Optional[str]
    category: str
    due_date: datetime.date
    priority: str
    is_completed: bool
    completed_at: Optional[datetime.datetime]
    created_at: datetime.datetime
    model_config = ConfigDict(from_attributes=True)

# --- Expenses ---
class ExpenseCreate(BaseModel):
    crop_id: Optional[int] = None
    category: str
    item_name: str
    quantity: Optional[str] = None
    cost: float
    expense_date: datetime.date = Field(default_factory=datetime.date.today)
    notes: Optional[str] = None

class ExpenseOut(ExpenseCreate):
    id: int
    created_at: datetime.datetime
    model_config = ConfigDict(from_attributes=True)

# --- Reports ---
class ReportOut(BaseModel):
    id: int
    observation_id: int
    report_number: str
    title: str
    file_path: str
    download_url: str
    created_at: datetime.datetime
    model_config = ConfigDict(from_attributes=True)

# --- Knowledge & RAG ---
class KnowledgeSearchRequest(BaseModel):
    query: str
    crop: Optional[str] = None
    top_k: int = 4

class KnowledgeSearchResult(BaseModel):
    document_title: str
    source_organization: str
    section: str
    content: str
    similarity_score: float
    reference_url: Optional[str] = None

# --- Evaluation ---
class EvaluationMetric(BaseModel):
    metric_name: str
    value: float
    description: str

class ModelEvaluationOut(BaseModel):
    model_name: str
    evaluation_status: str  # "Evaluation not yet performed." or "Completed"
    test_dataset_size: int = 0
    accuracy: Optional[float] = None
    precision: Optional[float] = None
    recall: Optional[float] = None
    f1_score: Optional[float] = None
    average_inference_time_ms: Optional[float] = None
    per_class_performance: List[Dict[str, Any]] = []
    confusion_matrix: List[List[int]] = []
    classes: List[str] = []
    rule_baseline_comparison: Dict[str, Any] = {}
