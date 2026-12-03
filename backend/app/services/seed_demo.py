import datetime
from typing import Dict, Any
from sqlalchemy.orm import Session

from backend.app.models.entities import Farm, Crop, Observation, Task, Expense, Report
from backend.app.services.crop_analysis.diagnostic_engine import CropDiagnosisService
from backend.app.services.weather.weather_service import WeatherService
from backend.app.services.risk.risk_engine import CropRiskEngine
from backend.app.services.reports.pdf_generator import CropReportGenerator


def seed_demo_datasets(db: Session, reset: bool = False) -> Dict[str, Any]:
    """
    Populates rich, realistic agronomic demo datasets for farmer walkthroughs
    and university external evaluations. Idempotent when reset=False.
    """
    if reset:
        db.query(Report).delete()
        db.query(Task).delete()
        db.query(Expense).delete()
        db.query(Observation).delete()
        db.query(Crop).delete()
        db.query(Farm).delete()
        db.commit()

    today = datetime.date.today()
    now = datetime.datetime.utcnow()

    # 1. Seed Farms & Crops if empty
    if db.query(Farm).count() == 0:
        farm1 = Farm(
            farmer_name="Ramesh Reddy",
            phone="9876543210",
            preferred_language="te",
            farm_name="Amaravati Precision Agro Farm",
            village="Thullur",
            district="Guntur",
            state="Andhra Pradesh",
            latitude=16.5062,
            longitude=80.6480,
            total_area_acres=6.5,
            soil_type="Black Alluvial Soil",
            irrigation_type="Drip & Furrow Irrigation"
        )
        farm2 = Farm(
            farmer_name="Srinivasa Rao",
            phone="9848012345",
            preferred_language="te",
            farm_name="Krishna Delta Progressive Farm",
            village="Tenali",
            district="Guntur",
            state="Andhra Pradesh",
            latitude=16.2428,
            longitude=80.6400,
            total_area_acres=4.2,
            soil_type="Clay Loam Soil",
            irrigation_type="Canal Flood & Sprinkler"
        )
        db.add_all([farm1, farm2])
        db.commit()
        db.refresh(farm1)
        db.refresh(farm2)

        crops_seed = [
            Crop(
                farm_id=farm1.id,
                crop_name="Rice / Paddy",
                variety="BPT 5204 (Samba Mahsuri)",
                field_name="North Field Block A",
                area_acres=3.5,
                planting_date=today - datetime.timedelta(days=45),
                growth_stage="Vegetative",
                health_status="At Risk",
                soil_moisture_level="Optimal",
                notes="Kharif paddy at active tillering stage; monitored closely for blast after humid spell."
            ),
            Crop(
                farm_id=farm1.id,
                crop_name="Chilli",
                variety="LCA 334 (Teja)",
                field_name="South Field Block B",
                area_acres=2.0,
                planting_date=today - datetime.timedelta(days=58),
                growth_stage="Flowering",
                health_status="Healthy",
                soil_moisture_level="Optimal",
                notes="Fertigated with 19-19-19 water soluble nutrients via drip lines."
            ),
            Crop(
                farm_id=farm1.id,
                crop_name="Tomato",
                variety="Arka Rakshak",
                field_name="East Poly-Plot C",
                area_acres=1.0,
                planting_date=today - datetime.timedelta(days=50),
                growth_stage="Fruiting",
                health_status="Diseased",
                soil_moisture_level="Moist",
                notes="Lower leaves showed target-board concentric lesions; bio-fungicide schedule started."
            ),
            Crop(
                farm_id=farm2.id,
                crop_name="Cotton",
                variety="BG-II Bollgard Hybrid",
                field_name="Delta Canal Block D",
                area_acres=4.2,
                planting_date=today - datetime.timedelta(days=65),
                growth_stage="Vegetative",
                health_status="Recovering",
                soil_moisture_level="Optimal",
                notes="Neem oil 1500 ppm spray applied for whitefly vector control."
            ),
        ]
        db.add_all(crops_seed)
        db.commit()

    farms = db.query(Farm).all()
    crops = db.query(Crop).all()
    crop_by_name = {}
    for c in crops:
        crop_by_name[c.crop_name] = c

    rice_crop = crop_by_name.get("Rice / Paddy") or (crops[0] if crops else None)
    chilli_crop = crop_by_name.get("Chilli") or rice_crop
    tomato_crop = crop_by_name.get("Tomato") or rice_crop
    cotton_crop = crop_by_name.get("Cotton") or rice_crop

    weather_data = WeatherService._get_fallback_weather(
        location_name="Vijayawada / Amaravati, AP",
        lat=16.5062,
        lon=80.6480
    )

    # 2. Seed Observations if none (or minimal without full demo set)
    if db.query(Observation).count() == 0:
        demo_obs_specs = [
            {
                "crop_obj": rice_crop,
                "crop_type": "Rice / Paddy",
                "growth_stage": "Vegetative",
                "plant_part": "Leaf",
                "symptoms": "Spindle-shaped elliptical lesions with ash gray center on lower paddy leaves",
                "days": 5,
                "treatments": "Urea top-dressing 10 days ago",
                "irrigation": "Normal (2-3 cm standing water)",
                "days_ago": 8,
                "severity_override": "High",
                "confidence_override": 0.89,
                "notes": "DEMO DATASET — Initial field outbreak capture for longitudinal progression benchmark."
            },
            {
                "crop_obj": rice_crop,
                "crop_type": "Rice / Paddy",
                "growth_stage": "Vegetative",
                "plant_part": "Leaf",
                "symptoms": "Lesion margins drying up with pale gray center after Pseudomonas & Tricyclazole spray",
                "days": 8,
                "treatments": "Pseudomonas fluorescens 10g/L foliar spray 4 days ago",
                "irrigation": "Controlled thin film irrigation",
                "days_ago": 1,
                "severity_override": "Moderate",
                "confidence_override": 0.91,
                "notes": "DEMO DATASET — Follow-up recovery scan confirming lesion expansion arrest."
            },
            {
                "crop_obj": tomato_crop,
                "crop_type": "Tomato",
                "growth_stage": "Fruiting",
                "plant_part": "Leaf",
                "symptoms": "Concentric brown target board rings and yellowing halo on lower tomato leaves",
                "days": 4,
                "treatments": "None recently",
                "irrigation": "Drip (Moist)",
                "days_ago": 3,
                "severity_override": "Moderate",
                "confidence_override": 0.87,
                "notes": "DEMO DATASET — Early Blight detection on Arka Rakshak fruiting block."
            },
            {
                "crop_obj": chilli_crop,
                "crop_type": "Chilli",
                "growth_stage": "Flowering",
                "plant_part": "Fruit & Stem",
                "symptoms": "Circular sunken dark necrotic spot with black acervuli rings on chilli pods",
                "days": 3,
                "treatments": "19-19-19 drip fertigation",
                "irrigation": "Drip Optimal",
                "days_ago": 2,
                "severity_override": "High",
                "confidence_override": 0.88,
                "notes": "DEMO DATASET — Anthracnose risk following evening dew accumulation."
            },
            {
                "crop_obj": cotton_crop,
                "crop_type": "Cotton",
                "growth_stage": "Vegetative",
                "plant_part": "Leaf",
                "symptoms": "Upward leaf curling and vein thickening with whitefly nymphs on underside",
                "days": 6,
                "treatments": "Azadirachtin 1500 ppm neem spray 5 days ago",
                "irrigation": "Furrow Optimal",
                "days_ago": 5,
                "severity_override": "Moderate",
                "confidence_override": 0.85,
                "notes": "DEMO DATASET — Vector-borne viral stress monitoring on BG-II cotton."
            },
        ]

        created_obs = []
        for spec in demo_obs_specs:
            diag = CropDiagnosisService.diagnose_crop(
                crop_type=spec["crop_type"],
                growth_stage=spec["growth_stage"],
                plant_part=spec["plant_part"],
                farmer_symptoms=spec["symptoms"],
                symptoms_started_days=spec["days"],
                recent_treatments=spec["treatments"],
                irrigation_status=spec["irrigation"],
                weather_data=weather_data,
                is_demo_requested=True
            )
            risk_info = CropRiskEngine.assess_risk(
                crop_name=spec["crop_type"],
                growth_stage=spec["growth_stage"],
                weather_data=weather_data,
                diagnosis_data=diag,
                soil_moisture=spec["irrigation"]
            )
            obs = Observation(
                crop_id=spec["crop_obj"].id if spec["crop_obj"] else None,
                image_url=None,
                crop_type=spec["crop_type"],
                growth_stage=spec["growth_stage"],
                plant_part=spec["plant_part"],
                farmer_symptoms=spec["symptoms"],
                symptoms_started_days=spec["days"],
                recent_treatments=spec["treatments"],
                irrigation_status=spec["irrigation"],
                disease_name=diag.get("disease_name", "Undetermined"),
                scientific_name=diag.get("scientific_name"),
                alternative_possibilities=diag.get("alternative_possibilities", []),
                confidence_score=spec["confidence_override"],
                confidence_label="High",
                severity_level=spec["severity_override"],
                symptoms_observed=diag.get("symptoms_observed", []),
                probable_cause=diag.get("probable_cause"),
                diagnosis_type=diag.get("diagnosis_type", "PROBABLE_DIAGNOSIS"),
                immediate_actions=diag.get("immediate_actions", []),
                organic_methods=diag.get("organic_methods", []),
                scientific_treatment=diag.get("scientific_treatment", {}),
                prevention_methods=diag.get("prevention_methods", []),
                recovery_plan=diag.get("recovery_plan", {}),
                evidence_reasoning=diag.get("evidence_reasoning", {}),
                citations=diag.get("citations", []),
                weather_context=weather_data.get("current", {}),
                risk_assessment=risk_info,
                is_demo_mode=True,
                notes=spec["notes"],
                created_at=now - datetime.timedelta(days=spec["days_ago"])
            )
            db.add(obs)
            created_obs.append(obs)
        db.commit()
        for o in created_obs:
            db.refresh(o)

    observations = db.query(Observation).order_by(Observation.created_at.desc()).all()

    # 3. Seed Tasks if empty (or top up if only basic startup tasks exist without completed history)
    if db.query(Task).count() == 0:
        tasks_seed = [
            Task(
                crop_id=rice_crop.id if rice_crop else None,
                observation_id=observations[0].id if observations else None,
                title="Scout lower canopy for Rice Blast spindle lesions",
                description="Verify lesion margins turn pale gray and check newly emerging tillers across Block A.",
                category="Crop Inspection",
                due_date=today,
                priority="Urgent",
                is_completed=False
            ),
            Task(
                crop_id=chilli_crop.id if chilli_crop else None,
                title="Inspect Chilli pods for early Anthracnose sunken spots",
                description="Remove and destroy any ripe pods showing dark circular lesions before picking.",
                category="Spraying",
                due_date=today + datetime.timedelta(days=1),
                priority="High",
                is_completed=False
            ),
            Task(
                crop_id=tomato_crop.id if tomato_crop else None,
                title="Prune infected lower tomato leaves & stake branches",
                description="Improve airflow at canopy base and avoid overhead splash watering.",
                category="Immediate Action",
                due_date=today + datetime.timedelta(days=2),
                priority="High",
                is_completed=False
            ),
            Task(
                crop_id=rice_crop.id if rice_crop else None,
                title="Clear field bund drainage channels before evening showers",
                description="Ensure excess rainwater drains freely without submerging tillers.",
                category="Irrigation",
                due_date=today + datetime.timedelta(days=3),
                priority="Medium",
                is_completed=False
            ),
            Task(
                crop_id=cotton_crop.id if cotton_crop else None,
                title="Install yellow sticky traps (12/acre) for whitefly monitoring",
                description="Track vector population after neem oil NSKE spray in Delta Block D.",
                category="Crop Inspection",
                due_date=today - datetime.timedelta(days=2),
                priority="Medium",
                is_completed=True,
                completed_at=now - datetime.timedelta(days=2)
            ),
            Task(
                crop_id=rice_crop.id if rice_crop else None,
                title="Halt urea top-dressing during humid blast alert",
                description="Prevent lush succulent leaf growth susceptible to fungal penetration.",
                category="Fertilizer",
                due_date=today - datetime.timedelta(days=5),
                priority="High",
                is_completed=True,
                completed_at=now - datetime.timedelta(days=5)
            ),
        ]
        db.add_all(tasks_seed)
        db.commit()

    # 4. Seed Expenses if empty
    if db.query(Expense).count() == 0:
        expenses_seed = [
            Expense(
                crop_id=rice_crop.id if rice_crop else None,
                category="Seeds",
                item_name="BPT 5204 Certified Foundation Seed",
                quantity="75 kg",
                cost=2850.0,
                expense_date=today - datetime.timedelta(days=45),
                notes="Treated with Trichoderma viride before nursery sowing."
            ),
            Expense(
                crop_id=rice_crop.id if rice_crop else None,
                category="Pesticide",
                item_name="Pseudomonas fluorescens Bio-Agent",
                quantity="2.5 kg",
                cost=650.0,
                expense_date=today - datetime.timedelta(days=6),
                notes="ICAR-recommended biological foliar blast spray."
            ),
            Expense(
                crop_id=rice_crop.id if rice_crop else None,
                category="Pesticide",
                item_name="Tricyclazole 75% WP Fungicide",
                quantity="300 g",
                cost=480.0,
                expense_date=today - datetime.timedelta(days=4),
                notes="Targeted systemic spray on North Field Block A."
            ),
            Expense(
                crop_id=chilli_crop.id if chilli_crop else None,
                category="Fertilizer",
                item_name="NPK 19-19-19 Water Soluble Fertigation",
                quantity="25 kg",
                cost=3100.0,
                expense_date=today - datetime.timedelta(days=12),
                notes="Split application via drip venturi during flowering."
            ),
            Expense(
                crop_id=tomato_crop.id if tomato_crop else None,
                category="Irrigation",
                item_name="Drip Inline Lateral Flushing & Pressure Check",
                quantity="1 acre plot",
                cost=950.0,
                expense_date=today - datetime.timedelta(days=9),
                notes="Ensures uniform root-zone moisture without wetting foliage."
            ),
            Expense(
                crop_id=cotton_crop.id if cotton_crop else None,
                category="Labor",
                item_name="Field Scouting & Inter-cultivation Weeding",
                quantity="4 worker-days",
                cost=1800.0,
                expense_date=today - datetime.timedelta(days=7),
                notes="Weed host removal around field bunds."
            ),
        ]
        db.add_all(expenses_seed)
        db.commit()

    # 5. Generate Official PDF Health Reports for Top Demo Observations if empty
    if db.query(Report).count() == 0 and observations:
        for obs in observations[:2]:
            farm_dict = None
            crop_dict = None
            if obs.crop:
                crop_dict = {
                    "crop_name": obs.crop.crop_name,
                    "variety": obs.crop.variety,
                    "growth_stage": obs.crop.growth_stage,
                    "field_name": obs.crop.field_name,
                }
                if obs.crop.farm:
                    farm_dict = {
                        "farmer_name": obs.crop.farm.farmer_name,
                        "village": obs.crop.farm.village,
                        "district": obs.crop.farm.district,
                        "farm_name": obs.crop.farm.farm_name,
                    }
            obs_dict = {
                "crop_identified": obs.crop_type,
                "growth_stage": obs.growth_stage,
                "affected_plant_part": obs.plant_part,
                "disease_name": obs.disease_name,
                "scientific_name": obs.scientific_name,
                "confidence_score": obs.confidence_score,
                "confidence_label": obs.confidence_label,
                "severity_level": obs.severity_level,
                "diagnosis_type": obs.diagnosis_type,
                "symptoms_observed": obs.symptoms_observed or [],
                "probable_cause": obs.probable_cause,
                "immediate_actions": obs.immediate_actions or [],
                "organic_methods": obs.organic_methods or [],
                "scientific_treatment": obs.scientific_treatment or {},
                "recovery_plan": obs.recovery_plan or {},
                "citations": obs.citations or [],
            }
            pdf_path = CropReportGenerator.generate_crop_health_report(
                observation=obs_dict,
                farm=farm_dict,
                crop=crop_dict,
            )
            rep = Report(
                observation_id=obs.id,
                report_number=pdf_path.stem,
                title=f"Crop Health Advisory: {obs.crop_type} ({obs.disease_name})",
                file_path=str(pdf_path),
            )
            db.add(rep)
        db.commit()

    return {
        "status": "seeded",
        "farms": db.query(Farm).count(),
        "crops": db.query(Crop).count(),
        "observations": db.query(Observation).count(),
        "tasks": db.query(Task).count(),
        "expenses": db.query(Expense).count(),
        "reports": db.query(Report).count(),
    }
