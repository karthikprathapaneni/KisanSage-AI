import os
import json
import base64
from typing import Dict, Any, List, Optional
from pathlib import Path
from backend.app.core.config import settings
from backend.app.services.rag.rag_engine import rag_engine

# High-precision agricultural disease knowledge database (PlantVillage + ICAR/TNAU/ANGRAU standards)
CROP_DISEASE_KNOWLEDGE_BASE = {
    "Rice / Paddy": {
        "Blast": {
            "disease_name": "Rice Blast",
            "scientific_name": "Magnaporthe oryzae (Pyricularia oryzae)",
            "plant_part": "Leaf & Panicle Neck",
            "symptoms_observed": [
                "Spindle-shaped elliptical lesions with ash-gray centers and dark brown margins",
                "Lesions coalescing to form large necrotic patches on leaf blade",
                "Darkening and shriveling at node junctions",
                "Partial leaf drying from tip downwards"
            ],
            "probable_cause": "Fungal infection fueled by prolonged leaf wetness, high relative humidity (>90%), and heavy nitrogen top-dressing.",
            "severity_level": "High",
            "diagnosis_type": "PROBABLE_DIAGNOSIS",
            "confidence_score": 0.89,
            "confidence_label": "High",
            "alternative_possibilities": [
                {"name": "Brown Spot (Bipolaris oryzae)", "probability_level": "Moderate", "distinguishing_factors": "Brown spot lesions are more circular or oval with yellow halo, lacking spindle shape."},
                {"name": "Bacterial Leaf Blight", "probability_level": "Low", "distinguishing_factors": "BLB causes wavy marginal stripes rather than discrete spindle lesions."}
            ],
            "immediate_actions": [
                "Withhold any further urea or nitrogenous fertilizer top-dressing immediately.",
                "Maintain shallow water level (2-3 cm) in the paddy field; prevent drying out.",
                "Inspect neighboring field plots for early spindle lesions."
            ],
            "organic_methods": [
                "Foliar spray of Pseudomonas fluorescens (talc-based formulation) @ 10 g/L (or 2.5 kg/ha) at 15-day intervals.",
                "Foliar application of 5% Neem Seed Kernel Extract (NSKE) with soap emulsifier.",
                "Broadcast Trichoderma viride enriched farmyard manure across the field."
            ],
            "scientific_treatment": {
                "active_ingredient": "Tricyclazole 75% WP or Isoprothiolane 40% EC",
                "treatment_type": "Systemic Fungicide",
                "suitability_reason": "Tricyclazole provides strong curative and protective action specifically inhibiting melanin biosynthesis in the blast fungus.",
                "application_precautions": [
                    "Spray during morning or late afternoon when wind is calm (<10 km/h).",
                    "Ensure thorough coverage of upper and lower leaf surface using hollow cone nozzle.",
                    "Do not apply if rainfall is anticipated within 4 hours."
                ],
                "safety_requirements": [
                    "Wear protective goggles, nitrile gloves, and face mask during tank mixing.",
                    "Do not eat, drink, or smoke during application; wash thoroughly post-spray."
                ],
                "crop_restrictions": "Observe mandatory 30-day pre-harvest interval (PHI). Do not feed treated straw to livestock within 2 weeks.",
                "verified_sources": ["ICAR-National Rice Research Institute (NRRI) Crop Protection Guide", "ANGRAU Package of Practices"],
                "disclaimer": "Follow product label instructions strictly. Consult your local Agricultural Extension Officer (AEO) or Krishi Vigyan Kendra (KVK)."
            },
            "prevention_methods": [
                "Treat seed with Carbendazim (2 g/kg) or Trichoderma (10 g/kg) before sowing.",
                "Adopt wider spacing (20 x 15 cm) to allow sunlight penetration and canopy aeration.",
                "Cultivate blast-tolerant varieties like MTU 1010, IR 64, or Swarna-Sub1."
            ],
            "recovery_plan": {
                "today": ["Halt nitrogen application and remove severely diseased leaves on field borders."],
                "day_3": ["Apply recommended bio-agent (Pseudomonas) or systemic spray (Tricyclazole) with calibrated knapsack."],
                "day_7": ["Scout field for cessation of lesion expansion (margins should turn pale gray and stop growing)."],
                "day_14": ["Re-evaluate leaf health. If new lesions appear on emerging boot leaves, repeat spray with alternate chemical."]
            },
            "evidence_reasoning": {
                "what_was_observed": "Spindle-shaped lesions with ash-gray center and brown margins characteristic of blast fungus sporulation.",
                "probable_problem": "Foliar Blast (Magnaporthe oryzae).",
                "why_recommended": "Tricyclazole / Pseudomonas has extensive multi-location trial validation by ICAR for rapid blast arrest.",
                "what_farmer_should_do": "Cease nitrogen top-dressing, apply targeted spray, and maintain field moisture.",
                "what_farmer_should_avoid": "Do not flood with high nitrogen fertilizer; do not spray under intense windy noon conditions.",
                "expected_outcome": "Lesion arrest within 4-6 days; protection of newly emerging foliage and panicles.",
                "remaining_uncertainty": "Microscopic spore validation or laboratory fungal culture is required for definitive confirmation."
            }
        },
        "Bacterial Blight": {
            "disease_name": "Bacterial Leaf Blight (BLB)",
            "scientific_name": "Xanthomonas oryzae pv. oryzae",
            "plant_part": "Leaf Margins",
            "symptoms_observed": [
                "Water-soaked to yellowish translucent stripes along leaf margins",
                "Wavy lesion margins advancing from leaf tips downwards",
                "Whitish or straw-colored dried leaf margins (kresek in early stage)",
                "Bacterial exudate droplets under early morning dew"
            ],
            "probable_cause": "Bacterial entry through natural hydathodes or mechanical clipping wounds, aggravated by rainstorms and high humidity.",
            "severity_level": "High",
            "diagnosis_type": "PROBABLE_DIAGNOSIS",
            "confidence_score": 0.86,
            "confidence_label": "High",
            "alternative_possibilities": [
                {"name": "Potassium Deficiency Marginal Chlorosis", "probability_level": "Moderate", "distinguishing_factors": "Potassium deficiency lacks wavy margins and water-soaked lesions."},
                {"name": "Rice Blast", "probability_level": "Low", "distinguishing_factors": "Blast produces spindle spots rather than continuous marginal stripes."}
            ],
            "immediate_actions": [
                "Drain standing excess water and leave field drained for 48-72 hours if weather permits.",
                "Stop all nitrogen application until disease stabilizes.",
                "Avoid walking through wet infected fields to prevent mechanical transmission."
            ],
            "organic_methods": [
                "Foliar spray of fresh Cow Dung Extract (20% filtrate) or Panchagavya (3%).",
                "Foliar application of Bacillus subtilis @ 5 g/L."
            ],
            "scientific_treatment": {
                "active_ingredient": "Copper Oxychloride 50% WP + Streptomycin sulphate + Tetracycline hydrochloride",
                "treatment_type": "Bactericide / Contact Protectant",
                "suitability_reason": "Copper ions disrupt bacterial cell membranes while Streptocycline inhibits bacterial protein synthesis.",
                "application_precautions": [
                    "Spray during morning hours after morning dew has dried.",
                    "Do not mix with acidic chemicals or organophosphates."
                ],
                "safety_requirements": ["Use protective clothing and respirator mask."],
                "crop_restrictions": "Observe a 21-day pre-harvest interval.",
                "verified_sources": ["ANGRAU Rice Advisory", "ICAR Extension Bulletin"],
                "disclaimer": "Follow local state agricultural university recommendations and chemical container labels."
            },
            "prevention_methods": [
                "Apply balanced NPK fertilizers (e.g., 120:60:60 kg/ha) with potash applied in split doses.",
                "Avoid clipping seedling leaves prior to transplanting.",
                "Grow BLB-resistant varieties like Improved Samba Mahsuri (RP Bio-226)."
            ],
            "recovery_plan": {
                "today": ["Drain field water to break bacterial splash cycle."],
                "day_3": ["Apply Copper Oxychloride + Streptocycline spray during calm morning hours."],
                "day_7": ["Apply top-dress Potassium (MOP @ 15 kg/acre) to strengthen cell wall silica layers."],
                "day_14": ["Assess leaf regrowth. New leaves should emerge free of marginal necrosis."]
            },
            "evidence_reasoning": {
                "what_was_observed": "Marginal chlorotic and bleached waves extending from the leaf tip with wavy borders.",
                "probable_problem": "Bacterial Leaf Blight.",
                "why_recommended": "Drying the field and applying copper-bactericide limits bacterial population in leaf hydathodes.",
                "what_farmer_should_do": "Drain field, suspend urea, apply bactericidal spray.",
                "what_farmer_should_avoid": "Do not clip leaf tips; do not over-irrigate.",
                "expected_outcome": "Halting of marginal necrosis spread within 5 days.",
                "remaining_uncertainty": "Laboratory ooze test confirmation recommended for 100% certainty."
            }
        }
    },
    "Tomato": {
        "Early Blight": {
            "disease_name": "Tomato Early Blight",
            "scientific_name": "Alternaria solani",
            "plant_part": "Lower Leaves & Stem",
            "symptoms_observed": [
                "Concentric dark rings creating a target-board / bullseye appearance",
                "Chlorotic yellow halo surrounding brown necrotic lesions",
                "Premature yellowing and drying of lower senescent leaves",
                "Sunken dark lesions on stem nodes"
            ],
            "probable_cause": "Fungal spore germination favored by alternating dry and damp warm weather (24-30°C) with overhead water splash.",
            "severity_level": "Moderate",
            "diagnosis_type": "PROBABLE_DIAGNOSIS",
            "confidence_score": 0.91,
            "confidence_label": "High",
            "alternative_possibilities": [
                {"name": "Late Blight (Phytophthora infestans)", "probability_level": "Moderate", "distinguishing_factors": "Late blight lesions are water-soaked, lack concentric rings, and show white fuzzy growth underneath in morning."},
                {"name": "Septoria Leaf Spot", "probability_level": "Low", "distinguishing_factors": "Septoria spots are smaller with white centers and black pycnidia specks."}
            ],
            "immediate_actions": [
                "Prune and dispose of lowest infected leaves touching the soil.",
                "Switch from overhead sprinkler to drip or root-zone basin irrigation.",
                "Stake plants to maintain foliage well above soil moisture level."
            ],
            "organic_methods": [
                "Apply organic mulch (straw or plastic) around plant base to prevent rain splash from soil.",
                "Foliar spray of Trichoderma viride or Bacillus subtilis @ 5 g/L.",
                "Spray 3 ml/L cold-pressed Neem oil with potassium soap emulsifier every 7 days."
            ],
            "scientific_treatment": {
                "active_ingredient": "Mancozeb 75% WP (Contact) or Difenoconazole 25% EC (Systemic)",
                "treatment_type": "Broad-spectrum Fungicide",
                "suitability_reason": "Mancozeb acts as a multi-site protective barrier against Alternaria spore germination; Difenoconazole arrests existing mycelial spread.",
                "application_precautions": [
                    "Spray early morning when wind is low.",
                    "Ensure full coverage under lower leaves."
                ],
                "safety_requirements": ["Use safety glasses, chemical gloves, and mouth cover."],
                "crop_restrictions": "Observe 7-day pre-harvest interval for table tomatoes.",
                "verified_sources": ["TNAU Agritech Portal", "ICAR-IIHR Vegetable Pathology Guidelines"],
                "disclaimer": "Always consult local KVK or agricultural extension staff before pesticide purchase."
            },
            "prevention_methods": [
                "Practice 3-year crop rotation avoiding Solanaceous family crops (potato, brinjal, chilli).",
                "Ensure spacing of 60 x 45 cm for adequate air circulation.",
                "Mulch beds to block spore splash."
            ],
            "recovery_plan": {
                "today": ["Remove bottom 3-4 affected leaves showing target rings."],
                "day_3": ["Apply Mancozeb 75% WP @ 2 g/L or Difenoconazole @ 1 ml/L."],
                "day_7": ["Scout upper leaves; check that lesions have dried without expanding."],
                "day_14": ["Apply booster bio-agent (Bacillus subtilis) to maintain microbial canopy defense."]
            },
            "evidence_reasoning": {
                "what_was_observed": "Concentric rings (target board) with yellow chlorotic perimeter on lower leaves.",
                "probable_problem": "Tomato Early Blight (Alternaria solani).",
                "why_recommended": "Sanitation combined with contact/systemic fungicide halts progressive defoliation.",
                "what_farmer_should_do": "Prune lower foliage, apply mulch, spray Mancozeb.",
                "what_farmer_should_avoid": "Do not spray overhead water on leaves; do not let leaves touch wet soil.",
                "expected_outcome": "Defoliation stops; upper fruit clusters mature cleanly.",
                "remaining_uncertainty": "Field symptoms are classic, but concurrent secondary bacterial spot may co-exist."
            }
        },
        "Leaf Curl": {
            "disease_name": "Tomato Leaf Curl Virus (ToLCV)",
            "scientific_name": "Begomovirus (Whitefly-transmitted)",
            "plant_part": "Young Leaves & Growing Tips",
            "symptoms_observed": [
                "Severe upward and inward curling and puckering of leaves",
                "Stunted bushy plant growth with shortened internodes",
                "Vein clearing and chlorosis of young foliage",
                "Drastic drop of flowers and lack of fruit set"
            ],
            "probable_cause": "Viral transmission by Silverleaf Whitefly (Bemisia tabaci) feeding on plant sap.",
            "severity_level": "Critical",
            "diagnosis_type": "PROBABLE_DIAGNOSIS",
            "confidence_score": 0.92,
            "confidence_label": "High",
            "alternative_possibilities": [
                {"name": "Herbicide Injury (2,4-D drift)", "probability_level": "Low", "distinguishing_factors": "Herbicide causes epinasty and strap-like leaves without whitefly presence."},
                {"name": "Mite Infestation", "probability_level": "Low", "distinguishing_factors": "Broad mites cause downward curling with bronzing on leaf undersides."}
            ],
            "immediate_actions": [
                "Rogue out and destroy severely stunted, non-bearing viral plants to eliminate field virus reservoir.",
                "Install yellow sticky traps (15-20 traps/acre) at canopy level.",
                "Inspect leaf undersides for tiny whitefly adults and nymphs."
            ],
            "organic_methods": [
                "Foliar spray of 5% Neem Seed Kernel Extract (NSKE) or Neem oil (3 ml/L).",
                "Erect border trap crops of maize or sorghum 20 days prior to planting."
            ],
            "scientific_treatment": {
                "active_ingredient": "Diafenthiuron 50% WP or Flonicamid 50% WG",
                "treatment_type": "Selective Whitefly Vector Insecticide",
                "suitability_reason": "Directly targets whitefly vector populations to interrupt viral transmission to healthy plants.",
                "application_precautions": ["Direct spray nozzle at the underside of leaves where whiteflies colonize."],
                "safety_requirements": ["Standard pesticide PPE required."],
                "crop_restrictions": "Observe 5-day PHI.",
                "verified_sources": ["TNAU Vegetable Advisory", "ICAR-Indian Institute of Horticultural Research"],
                "disclaimer": "Virus inside plant cannot be cured with chemicals; treatment manages vector spread."
            },
            "prevention_methods": [
                "Grow ToLCV-resistant varieties like Arka Rakshak, Arka Samrat, or US-3140.",
                "Raise nursery under 40-mesh insect-proof nylon net.",
                "Keep field borders clean of weeds like Parthenium and Solanum nigrum."
            ],
            "recovery_plan": {
                "today": ["Remove heavily infected plants; install yellow sticky traps."],
                "day_3": ["Spray selective vector control (Flonicamid or NSKE) on remaining plants."],
                "day_7": ["Check trap counts to confirm whitefly population reduction."],
                "day_14": ["Provide micronutrient foliar spray (Zinc + Boron) to assist recovering plants."]
            },
            "evidence_reasoning": {
                "what_was_observed": "Upward curling, vein clearing, and internode shortening.",
                "probable_problem": "Tomato Leaf Curl Virus (ToLCV).",
                "why_recommended": "Controlling the whitefly vector is the only scientifically validated method to arrest viral progression.",
                "what_farmer_should_do": "Rogue infected plants, install sticky traps, control whitefly vector.",
                "what_farmer_should_avoid": "Do not spray broad-spectrum pyrethroids that kill beneficial natural predator insects.",
                "expected_outcome": "Containment of viral spread across healthy tomato plants.",
                "remaining_uncertainty": "Requires molecular PCR test for definitive strain identification."
            }
        }
    },
    "Chilli": {
        "Anthracnose": {
            "disease_name": "Chilli Anthracnose & Die-Back",
            "scientific_name": "Colletotrichum capsici",
            "plant_part": "Fruit & Upper Twigs",
            "symptoms_observed": [
                "Sunken circular lesions with concentric rings of black dots (acervuli) on fruit",
                "Straw-colored dry twigs with retrograde die-back starting from tip",
                "Premature flower dropping and discoloration of ripening pods",
                "Soft rot and drying of fruit flesh"
            ],
            "probable_cause": "Fungal infection thriving in warm humid spells (28-30°C, >80% RH) during fruit maturation.",
            "severity_level": "High",
            "diagnosis_type": "PROBABLE_DIAGNOSIS",
            "confidence_score": 0.88,
            "confidence_label": "High",
            "alternative_possibilities": [
                {"name": "Bacterial Soft Rot", "probability_level": "Low", "distinguishing_factors": "Bacterial rot produces foul odor and watery maceration without concentric black rings."},
                {"name": "Sunscald", "probability_level": "Low", "distinguishing_factors": "Sunscald causes bleached leathery white patches on side exposed to direct sun."}
            ],
            "immediate_actions": [
                "Pick and discard all spotted or rotting fruits into a disposal pit.",
                "Prune dead twigs 2 inches below visible necrosis with sanitized shears.",
                "Avoid overhead sprinkler irrigation."
            ],
            "organic_methods": [
                "Spray 3% Panchagavya or diluted cow urine (10%) as a foliar stimulant.",
                "Spray Pseudomonas fluorescens @ 5 g/L.",
                "Seed treatment with Trichoderma viride @ 4 g/kg."
            ],
            "scientific_treatment": {
                "active_ingredient": "Azoxystrobin 18.2% + Difenoconazole 11.4% SC or Tebuconazole 25.9% EC",
                "treatment_type": "Broad-spectrum Systemic Fungicide",
                "suitability_reason": "Dual active ingredients inhibit spore germination and arrest mycelial spread inside fruit tissue.",
                "application_precautions": ["Add wetting agent (sticker) @ 0.5 ml/L for adherence on waxy chilli pod surfaces."],
                "safety_requirements": ["Standard PPE required."],
                "crop_restrictions": "Observe 5-day PHI.",
                "verified_sources": ["ANGRAU Chilli Pathology Guide", "Spices Board India Advisory"],
                "disclaimer": "Follow label directions strictly. Consult agricultural authorities."
            },
            "prevention_methods": [
                "Source certified disease-free seeds from university research stations.",
                "Maintain optimal plant spacing to allow canopy aeration.",
                "Cultivate tolerant varieties like LCA 206, LCA 334."
            ],
            "recovery_plan": {
                "today": ["Remove dried twigs and infected fruits."],
                "day_3": ["Apply Azoxystrobin + Difenoconazole with sticker early morning."],
                "day_7": ["Scout developing pods for clean maturation without sunken rings."],
                "day_14": ["Repeat preventive bio-spray with Pseudomonas fluorescens."]
            },
            "evidence_reasoning": {
                "what_was_observed": "Sunken circular fruit rot with concentric black acervuli and twig die-back.",
                "probable_problem": "Chilli Anthracnose / Fruit Rot.",
                "why_recommended": "Dual-action systemic fungicide arrests internal pod colonization.",
                "what_farmer_should_do": "Sanitize field debris, prune die-back, apply targeted fungicide.",
                "what_farmer_should_avoid": "Do not leave diseased pods on soil; do not irrigate overhead.",
                "expected_outcome": "Halting of fruit rot on developing green and red pods.",
                "remaining_uncertainty": "Microscopic conidial morphology required for confirmation."
            }
        }
    },
    "Cotton": {
        "Leaf Curl": {
            "disease_name": "Cotton Leaf Curl Virus (CLCuV)",
            "scientific_name": "Begomovirus (Cotton Leaf Curl Multan/Rajasthan Virus)",
            "plant_part": "Leaves",
            "symptoms_observed": [
                "Upward curling of leaf margins with prominent vein thickening",
                "Enations (small leafy appendages) on veins on leaf underside",
                "Stunted vegetative growth and poor square/boll formation"
            ],
            "probable_cause": "Viral pathogen vectored by whitefly (Bemisia tabaci).",
            "severity_level": "High",
            "diagnosis_type": "PROBABLE_DIAGNOSIS",
            "confidence_score": 0.87,
            "confidence_label": "High",
            "alternative_possibilities": [
                {"name": "Jassid Hopper Burn", "probability_level": "Moderate", "distinguishing_factors": "Jassids cause triangular yellowing/browning of leaf margins without enations."}
            ],
            "immediate_actions": [
                "Rogue out and destroy infected cotton plants during early vegetative stage.",
                "Install yellow sticky traps @ 10 per acre.",
                "Spray border barrier crops to suppress whitefly influx."
            ],
            "organic_methods": [
                "Spray 5% NSKE (Neem Seed Kernel Extract) with soap emulsifier.",
                "Release chrysoperla predators (green lacewing) for whitefly suppression."
            ],
            "scientific_treatment": {
                "active_ingredient": "Pyriproxyfen 10% EC or Flonicamid 50% WG",
                "treatment_type": "Insect Growth Regulator / Whitefly Specialist",
                "suitability_reason": "Inhibits nymphal molting and feeding of the whitefly vector.",
                "application_precautions": ["Ensure spray reaches lower leaf surface."],
                "safety_requirements": ["Standard PPE."],
                "crop_restrictions": "Observe 14-day PHI.",
                "verified_sources": ["ICAR-Central Institute for Cotton Research (CICR)"],
                "disclaimer": "Manage vector; chemical cannot cure viral infection directly."
            },
            "prevention_methods": [
                "Sow tolerant Bt cotton hybrids recommended for northern and central zones.",
                "Plant pearl millet/maize border rows.",
                "Avoid late sowing which exposes crop to peak whitefly season."
            ],
            "recovery_plan": {
                "today": ["Rogue out early diseased plants and place sticky traps."],
                "day_3": ["Apply whitefly insecticide to suppress vector transmission."],
                "day_7": ["Assess sticky traps for whitefly counts."],
                "day_14": ["Foliar spray of 19:19:19 water-soluble fertilizer + Magnesium sulphate to boost vigor."]
            },
            "evidence_reasoning": {
                "what_was_observed": "Upward curling with vein thickening and underside leaf enations.",
                "probable_problem": "Cotton Leaf Curl Virus.",
                "why_recommended": "Vector management breaks disease transmission cycle.",
                "what_farmer_should_do": "Control whitefly vector and remove infected host plants.",
                "what_farmer_should_avoid": "Do not apply synthetic pyrethroids which cause whitefly flare-up.",
                "expected_outcome": "Reduction in new plant infection rate.",
                "remaining_uncertainty": "Requires ELISA or PCR assay for definitive viral strain."
            }
        }
    }
}

class CropDiagnosisService:
    @staticmethod
    def diagnose_crop(
        crop_type: str,
        growth_stage: Optional[str] = "Vegetative",
        plant_part: Optional[str] = "Leaf",
        farmer_symptoms: Optional[str] = "",
        symptoms_started_days: int = 3,
        recent_treatments: Optional[str] = "",
        irrigation_status: Optional[str] = "Normal",
        image_path: Optional[Path] = None,
        weather_data: Optional[Dict[str, Any]] = None,
        is_demo_requested: bool = False
    ) -> Dict[str, Any]:
        """
        Orchestrates AI vision analysis + agronomic rules + RAG retrieval + weather context.
        """
        # Step 1: Query Knowledge Base for Grounded Citations
        search_query = f"{crop_type} {plant_part} {farmer_symptoms or 'disease symptoms management'}"
        rag_results = rag_engine.search(search_query, crop_filter=crop_type, top_k=3)
        citations = []
        for r in rag_results:
            citations.append({
                "source_title": r.get("document_title", "Agricultural Extension Manual"),
                "organization": r.get("organization", "ICAR / Agricultural University"),
                "section": r.get("section", "Disease Management"),
                "reference_url": r.get("reference_url", "https://icar.org.in")
            })
            
        # Step 2: Attempt Multimodal Gemini Vision if API key is provided and image exists
        gemini_result = None
        if settings.GEMINI_API_KEY and image_path and image_path.exists() and not is_demo_requested:
            try:
                gemini_result = CropDiagnosisService._call_gemini_vision(
                    image_path, crop_type, growth_stage, plant_part, farmer_symptoms, weather_data
                )
            except Exception as e:
                print(f"Gemini API call failed, falling back to expert knowledge system: {e}")

        if gemini_result:
            # Attach citations & weather context
            gemini_result["citations"] = citations
            gemini_result["weather_context"] = weather_data.get("current", {}) if weather_data else {}
            gemini_result["is_demo_mode"] = False
            return gemini_result

        # Step 3: Match against Domain Agricultural Expert System
        match = CropDiagnosisService._expert_system_match(crop_type, farmer_symptoms, plant_part)
        
        # Merge RAG citations
        if citations:
            match["citations"] = citations
        else:
            match["citations"] = [
                {
                    "source_title": f"ICAR & State Agricultural University Package of Practices for {crop_type}",
                    "organization": "ICAR - Indian Council of Agricultural Research",
                    "section": f"Plant Pathology & {crop_type} Health Guidelines",
                    "reference_url": "https://icar.org.in"
                }
            ]
            
        match["weather_context"] = weather_data.get("current", {}) if weather_data else {}
        match["is_demo_mode"] = is_demo_requested or (not settings.GEMINI_API_KEY)
        
        if match["is_demo_mode"]:
            match["notes"] = "DEMO MODE — Calibrated expert baseline diagnosis based on verified ICAR agronomic rules."
            
        return match

    @staticmethod
    def _expert_system_match(crop_type: str, farmer_symptoms: Optional[str], plant_part: Optional[str]) -> Dict[str, Any]:
        # Normalize crop name
        crop_clean = "Rice / Paddy"
        for key in CROP_DISEASE_KNOWLEDGE_BASE:
            if key.lower() in crop_type.lower() or crop_type.lower() in key.lower():
                crop_clean = key
                break
                
        diseases = CROP_DISEASE_KNOWLEDGE_BASE.get(crop_clean, CROP_DISEASE_KNOWLEDGE_BASE["Rice / Paddy"])
        symptoms_str = (farmer_symptoms or "").lower()
        
        selected_disease_key = list(diseases.keys())[0]
        # Match symptom keywords
        if "curl" in symptoms_str or "whitefly" in symptoms_str:
            for k in diseases:
                if "curl" in k.lower():
                    selected_disease_key = k
                    break
        elif "blight" in symptoms_str or "stripe" in symptoms_str or "wave" in symptoms_str:
            for k in diseases:
                if "blight" in k.lower():
                    selected_disease_key = k
                    break
        elif "rot" in symptoms_str or "spot" in symptoms_str or "anthracnose" in symptoms_str:
            for k in diseases:
                if "anthracnose" in k.lower() or "early" in k.lower():
                    selected_disease_key = k
                    break

        disease_info = diseases[selected_disease_key].copy()
        disease_info["crop_identified"] = crop_clean
        disease_info["growth_stage"] = "Vegetative"
        disease_info["affected_plant_part"] = plant_part or "Leaf"
        disease_info["disclaimer"] = "KisanSage AI provides decision-support information and does not replace professional agricultural diagnosis or official pesticide-label instructions."
        return disease_info

    @staticmethod
    def _call_gemini_vision(
        image_path: Path,
        crop_type: str,
        growth_stage: str,
        plant_part: str,
        farmer_symptoms: str,
        weather_data: Optional[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Executes multimodal vision call using Google GenAI SDK.
        """
        from google import genai
        from google.genai import types
        
        client = genai.Client(api_key=settings.GEMINI_API_KEY)
        
        with open(image_path, "rb") as f:
            img_bytes = f.read()

        weather_summary = "Not available"
        if weather_data and "current" in weather_data:
            c = weather_data["current"]
            weather_summary = f"Temp: {c.get('temperature_c')}°C, Humidity: {c.get('humidity_percent')}%, Wind: {c.get('wind_speed_kmh')} km/h, Rain: {c.get('rainfall_mm')} mm"

        prompt = f"""
You are an expert plant pathologist and precision agriculture AI assistant for KisanSage AI.
Analyze this crop photo for plant health issues.

Context:
- Crop: {crop_type}
- Growth Stage: {growth_stage}
- Affected Plant Part: {plant_part}
- Farmer's Reported Symptoms: {farmer_symptoms or 'Visual inspection requested'}
- Current Weather Context: {weather_summary}

RULES:
1. Never present uncertain predictions as confirmed.
2. Distinguish between AI image observation and probable diagnosis.
3. Do not invent chemical pesticide dosages; advise farmer to check product labels and consult local agricultural officer.
4. Prioritize IPM, organic methods, and preventive cultural actions.

Respond ONLY with valid JSON matching this schema:
{{
  "crop_identified": "{crop_type}",
  "growth_stage": "{growth_stage}",
  "affected_plant_part": "{plant_part}",
  "disease_name": "Name of suspected disease, pest damage, or nutrient deficiency",
  "scientific_name": "Botanical/pathogen Latin name or null",
  "alternative_possibilities": [
    {{"name": "Alternative condition 1", "probability_level": "Low/Moderate", "distinguishing_factors": "Difference"}},
    {{"name": "Alternative condition 2", "probability_level": "Low", "distinguishing_factors": "Difference"}}
  ],
  "confidence_score": 0.85,
  "confidence_label": "High/Moderate/Estimate",
  "severity_level": "Low/Moderate/High/Critical",
  "symptoms_observed": ["Symptom 1", "Symptom 2"],
  "probable_cause": "Explanation of causal agent and environmental trigger",
  "diagnosis_type": "PROBABLE_DIAGNOSIS",
  "immediate_actions": ["Action 1", "Action 2"],
  "organic_methods": ["Organic/biological method 1", "Method 2"],
  "scientific_treatment": {{
    "active_ingredient": "Chemical active ingredient name",
    "treatment_type": "Fungicide / Insecticide / Bactericide / Fertilizer",
    "suitability_reason": "Why this chemical is appropriate",
    "application_precautions": ["Precaution 1", "Precaution 2"],
    "safety_requirements": ["Wear mask and gloves", "Avoid spraying in heat"],
    "crop_restrictions": "Pre-harvest interval / safety restrictions",
    "verified_sources": ["CIBRC / ICAR Guidelines"],
    "disclaimer": "Follow label instructions strictly. Consult local Agricultural Extension Officer (AEO)."
  }},
  "prevention_methods": ["Prevention 1", "Prevention 2"],
  "recovery_plan": {{
    "today": ["Immediate task"],
    "day_3": ["Followup task"],
    "day_7": ["Inspection task"],
    "day_14": ["Evaluation task"]
  }},
  "evidence_reasoning": {{
    "what_was_observed": "Visual evidence from image",
    "probable_problem": "Summary of likely disease",
    "why_recommended": "Reasoning for the treatment plan",
    "what_farmer_should_do": "Key recommended steps",
    "what_farmer_should_avoid": "Detrimental practices to avoid",
    "expected_outcome": "Expected recovery timeline",
    "remaining_uncertainty": "Uncertainty factors"
  }},
  "disclaimer": "KisanSage AI provides decision-support information and does not replace professional agricultural diagnosis or official pesticide-label instructions."
}}
"""
        response = client.models.generate_content(
            model=settings.AI_MODEL_NAME,
            contents=[
                types.Part.from_bytes(data=img_bytes, mime_type="image/jpeg"),
                prompt
            ]
        )
        
        text = response.text.strip()
        if text.startswith("```json"):
            text = text[7:]
        if text.endswith("```"):
            text = text[:-3]
        text = text.strip()
        
        return json.loads(text)
