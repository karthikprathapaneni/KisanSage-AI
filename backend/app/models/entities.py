import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, Text, DateTime, Date, ForeignKey, JSON
from sqlalchemy.orm import relationship
from backend.app.core.database import Base

class Farm(Base):
    __tablename__ = "farms"

    id = Column(Integer, primary_key=True, index=True)
    farmer_name = Column(String(100), nullable=False)
    phone = Column(String(20), nullable=True)
    preferred_language = Column(String(10), default="te")  # te = Telugu, en = English
    farm_name = Column(String(100), nullable=False)
    village = Column(String(100), default="Amaravati")
    district = Column(String(100), default="Guntur")
    state = Column(String(100), default="Andhra Pradesh")
    latitude = Column(Float, default=16.5062)
    longitude = Column(Float, default=80.6480)
    total_area_acres = Column(Float, default=5.0)
    soil_type = Column(String(100), default="Red Sandy Loam")
    irrigation_type = Column(String(100), default="Drip / Borewell")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    crops = relationship("Crop", back_populates="farm", cascade="all, delete-orphan")

class Crop(Base):
    __tablename__ = "crops"

    id = Column(Integer, primary_key=True, index=True)
    farm_id = Column(Integer, ForeignKey("farms.id"), nullable=False)
    crop_name = Column(String(100), nullable=False)  # Rice / Paddy, Tomato, Chilli, Cotton, etc.
    variety = Column(String(100), nullable=True)
    field_name = Column(String(100), nullable=False)
    area_acres = Column(Float, default=2.0)
    planting_date = Column(Date, default=datetime.date.today)
    growth_stage = Column(String(50), default="Vegetative")  # Seedling, Vegetative, Flowering, Fruiting, Maturity
    health_status = Column(String(50), default="Healthy")  # Healthy, At Risk, Diseased, Recovering
    soil_moisture_level = Column(String(50), default="Optimal")
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    farm = relationship("Farm", back_populates="crops")
    observations = relationship("Observation", back_populates="crop", cascade="all, delete-orphan")
    tasks = relationship("Task", back_populates="crop", cascade="all, delete-orphan")
    expenses = relationship("Expense", back_populates="crop", cascade="all, delete-orphan")

class Observation(Base):
    __tablename__ = "observations"

    id = Column(Integer, primary_key=True, index=True)
    crop_id = Column(Integer, ForeignKey("crops.id"), nullable=True)
    image_url = Column(String(255), nullable=True)
    crop_type = Column(String(100), nullable=False)
    growth_stage = Column(String(50), nullable=True)
    plant_part = Column(String(50), default="Leaf")
    farmer_symptoms = Column(Text, nullable=True)
    symptoms_started_days = Column(Integer, default=3)
    recent_treatments = Column(Text, nullable=True)
    irrigation_status = Column(String(100), nullable=True)
    
    # AI Diagnosis output
    disease_name = Column(String(150), nullable=False)
    scientific_name = Column(String(150), nullable=True)
    alternative_possibilities = Column(JSON, default=list)
    confidence_score = Column(Float, default=0.0)
    confidence_label = Column(String(50), default="Estimate")  # High, Moderate, Low / Estimate
    severity_level = Column(String(50), default="Moderate")  # Low, Moderate, High, Critical
    symptoms_observed = Column(JSON, default=list)
    probable_cause = Column(Text, nullable=True)
    diagnosis_type = Column(String(50), default="PROBABLE_DIAGNOSIS")  # AI_IMAGE_OBSERVATION, PROBABLE_DIAGNOSIS, CONFIRMED_DIAGNOSIS
    
    # Recommendation details
    immediate_actions = Column(JSON, default=list)
    organic_methods = Column(JSON, default=list)
    scientific_treatment = Column(JSON, default=dict)
    prevention_methods = Column(JSON, default=list)
    recovery_plan = Column(JSON, default=dict)  # { "today": [...], "day_3": [...], "day_7": [...], "day_14": [...] }
    
    # Explainability & Evidence
    evidence_reasoning = Column(JSON, default=dict)
    citations = Column(JSON, default=list)
    
    # Risk and Weather Context
    weather_context = Column(JSON, default=dict)
    risk_assessment = Column(JSON, default=dict)
    
    # Metadata
    is_demo_mode = Column(Boolean, default=False)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    crop = relationship("Crop", back_populates="observations")
    reports = relationship("Report", back_populates="observation", cascade="all, delete-orphan")

    @property
    def crop_identified(self) -> str:
        return self.crop_type

    @property
    def affected_plant_part(self) -> str:
        return self.plant_part or "Leaf"

class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    crop_id = Column(Integer, ForeignKey("crops.id"), nullable=True)
    observation_id = Column(Integer, ForeignKey("observations.id"), nullable=True)
    title = Column(String(150), nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String(50), default="Crop Inspection")  # Immediate Action, Irrigation, Fertilizer, Spraying, Inspection, Follow-up
    due_date = Column(Date, default=datetime.date.today)
    priority = Column(String(20), default="Medium")  # Low, Medium, High, Urgent
    is_completed = Column(Boolean, default=False)
    completed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    crop = relationship("Crop", back_populates="tasks")

class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Integer, primary_key=True, index=True)
    crop_id = Column(Integer, ForeignKey("crops.id"), nullable=True)
    category = Column(String(50), nullable=False)  # Seeds, Fertilizer, Pesticide, Labor, Irrigation, Machinery, Other
    item_name = Column(String(100), nullable=False)
    quantity = Column(String(50), nullable=True)
    cost = Column(Float, nullable=False)
    expense_date = Column(Date, default=datetime.date.today)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    crop = relationship("Crop", back_populates="expenses")

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    observation_id = Column(Integer, ForeignKey("observations.id"), nullable=False)
    report_number = Column(String(50), unique=True, nullable=False)
    title = Column(String(150), nullable=False)
    file_path = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    observation = relationship("Observation", back_populates="reports")

class KnowledgeDocument(Base):
    __tablename__ = "knowledge_documents"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    source_organization = Column(String(150), nullable=False)  # ICAR, ANGRAU, TNAU, FAO, etc.
    crop = Column(String(100), nullable=True)
    document_type = Column(String(50), default="manual")  # advisory, manual, research_bulletin, guideline
    file_path = Column(String(255), nullable=True)
    reference_url = Column(String(255), nullable=True)
    chunk_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
