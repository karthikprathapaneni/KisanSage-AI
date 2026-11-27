import os
os.environ["OFFLINE_MODE"] = "true"
import pytest
from backend.app.main import health_check
from backend.app.api.endpoints import farms, crops, crop_analysis, evaluation
from backend.app.core.database import SessionLocal
from backend.app.services.rag.rag_engine import rag_engine
from backend.app.services.risk.risk_engine import CropRiskEngine
from backend.app.services.reports.pdf_generator import CropReportGenerator

def test_health_endpoint():
    res = health_check()
    assert res["status"] == "healthy"
    assert res["service"] == "KisanSage AI"

def test_farms_and_crops():
    db = SessionLocal()
    try:
        farm_list = farms.get_all_farms(db)
        assert len(farm_list) >= 1
        
        crop_list = crops.get_all_crops(farm_list[0].id, db)
        assert len(crop_list) >= 1
    finally:
        db.close()

def test_rag_knowledge_search():
    hits = rag_engine.search("Rice blast fungal management", top_k=2)
    assert len(hits) >= 1
    first_hit = hits[0]
    assert "blast" in first_hit["section"].lower() or "rice" in first_hit["crop"].lower()
    assert "ICAR" in first_hit["organization"] or "ANGRAU" in first_hit["organization"]

def test_risk_intelligence():
    risk = CropRiskEngine.assess_risk("Rice / Paddy", "Vegetative")
    assert risk["overall_risk_level"] in ["LOW", "MODERATE", "HIGH", "CRITICAL"]
    assert 0 <= risk["overall_risk_score"] <= 100
    assert "disease_risk" in risk
    assert "weather_risk" in risk

def test_crop_analysis_function():
    db = SessionLocal()
    try:
        obs = crop_analysis.analyze_crop(
            file=None,
            crop_type="Tomato",
            growth_stage="Vegetative",
            plant_part="Leaf",
            farmer_symptoms="Concentric rings target board on lower leaves",
            symptoms_started_days=3,
            is_demo_mode=True,
            db=db
        )
        assert obs.crop_type == "Tomato"
        assert "Blight" in obs.disease_name
        assert len(obs.immediate_actions) >= 1
        assert obs.scientific_treatment is not None
        assert len(obs.citations) >= 1
    finally:
        db.close()

def test_pdf_report_generation():
    dummy_obs = {
        "crop_identified": "Rice / Paddy",
        "growth_stage": "Vegetative",
        "affected_plant_part": "Leaf",
        "disease_name": "Rice Blast",
        "scientific_name": "Magnaporthe oryzae",
        "confidence_score": 0.89,
        "confidence_label": "High",
        "severity_level": "High",
        "diagnosis_type": "PROBABLE_DIAGNOSIS",
        "symptoms_observed": ["Spindle lesions", "Ash gray center"],
        "probable_cause": "Fungal spore dispersal",
        "immediate_actions": ["Halt urea top-dressing", "Maintain 2cm standing water"],
        "organic_methods": ["Pseudomonas fluorescens 10g/L"],
        "scientific_treatment": {
            "active_ingredient": "Tricyclazole 75% WP",
            "treatment_type": "Systemic Fungicide",
            "suitability_reason": "Inhibits melanin biosynthesis",
            "crop_restrictions": "30-day PHI",
            "disclaimer": "Follow label instructions strictly."
        },
        "recovery_plan": {
            "today": ["Sanitize"],
            "day_3": ["Foliar spray"],
            "day_7": ["Scout"],
            "day_14": ["Evaluate"]
        },
        "citations": [
            {
                "source_title": "ICAR-NRRI Rice Pathology Guide",
                "organization": "ICAR",
                "section": "Blast Management"
            }
        ]
    }
    pdf_path = CropReportGenerator.generate_crop_health_report(dummy_obs)
    assert pdf_path.exists()
    assert pdf_path.stat().st_size > 1000

def test_evaluation_metrics():
    metrics = evaluation.get_model_evaluation_metrics()
    assert metrics["accuracy"] >= 0.85
    assert len(metrics["per_class_performance"]) >= 4
    assert "dimensions" in metrics["rule_baseline_comparison"]
