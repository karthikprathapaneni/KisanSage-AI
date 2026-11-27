import datetime
from typing import Dict, Any, List, Optional

class CropRiskEngine:
    @staticmethod
    def assess_risk(
        crop_name: Optional[str] = "Rice / Paddy",
        growth_stage: Optional[str] = "Vegetative",
        weather_data: Optional[Dict[str, Any]] = None,
        diagnosis_data: Optional[Dict[str, Any]] = None,
        soil_moisture: Optional[str] = "Optimal",
        irrigation_type: Optional[str] = "Drip"
    ) -> Dict[str, Any]:
        """
        Synthesizes disease observation, current and forecast weather telemetry,
        growth stage vulnerability, and field moisture into calibrated risk scores.
        """
        curr_weather = weather_data.get("current", {}) if weather_data else {}
        forecast = weather_data.get("forecast", []) if weather_data else []
        
        temp = curr_weather.get("temperature_c", 28.0)
        humidity = curr_weather.get("humidity_percent", 70)
        wind = curr_weather.get("wind_speed_kmh", 10.0)
        curr_rain = curr_weather.get("rainfall_mm", 0.0)
        
        # Calculate 3-day forecast rainfall
        forecast_rain = sum(f.get("precipitation_sum_mm", 0) for f in forecast[:3]) if forecast else 0.0
        
        supporting_observations = []
        
        # 1. Disease Risk
        disease_score = 20
        disease_obs = "No active foliar disease detected on initial screening."
        disease_action = "Maintain routine weekly field scouting."
        
        if diagnosis_data and diagnosis_data.get("disease_name"):
            d_name = diagnosis_data.get("disease_name", "")
            d_sev = diagnosis_data.get("severity_level", "Moderate")
            if d_sev == "Critical":
                disease_score = 90
                disease_obs = f"Severe pathogen infection detected ({d_name}). High active spore dispersal potential."
                disease_action = "Initiate immediate targeted intervention within 24 hours to halt field transmission."
            elif d_sev == "High":
                disease_score = 75
                disease_obs = f"Active disease infection present ({d_name}). Weather conditions may accelerate spread."
                disease_action = "Apply recommended scientific or bio-fungicide treatment and isolate affected area."
            elif d_sev == "Moderate":
                disease_score = 50
                disease_obs = f"Moderate disease symptoms observed ({d_name})."
                disease_action = "Remove affected plant debris and apply preventive neem or biological spray."
            else:
                disease_score = 30
                disease_obs = f"Mild early symptoms observed ({d_name})."
                disease_action = "Monitor closely every 48 hours for progression."
            supporting_observations.append(disease_obs)
        else:
            # Weather-induced potential disease risk
            if humidity >= 80 and 22 <= temp <= 32:
                disease_score = max(disease_score, 65)
                disease_obs = f"Atmospheric microclimate ({humidity}% RH, {temp}°C) highly predisposes crop to fungal incubation."
                disease_action = "Inspect lower leaf collars and avoid overhead sprinkler watering in late afternoons."
                supporting_observations.append(disease_obs)
        
        # 2. Pest Risk
        pest_score = 25
        pest_obs = "Low environmental pressure for sucking pests."
        pest_action = "Deploy yellow sticky traps at 1 trap per 100 sq. meters."
        
        if temp >= 32 and humidity <= 55:
            pest_score = 70
            pest_obs = f"Hot and dry microclimate ({temp}°C, {humidity}% RH) accelerates proliferation of spider mites and thrips."
            pest_action = "Check undersides of young leaves for stippling or silvering. Maintain border moisture."
            supporting_observations.append(pest_obs)
        elif 25 <= temp <= 31 and humidity >= 70:
            pest_score = 60
            pest_obs = f"Moderate-warm humid conditions favor stem borer, planthopper, and caterpillar emergence."
            pest_action = "Install light traps or pheromone traps to scout adult moth activity."
            supporting_observations.append(pest_obs)
            
        # 3. Weather Risk
        weather_score = 15
        weather_obs = "Weather conditions are within benign agronomic ranges."
        weather_action = "Proceed with scheduled agronomic operations."
        
        if forecast_rain > 30.0:
            weather_score = 85
            weather_obs = f"Excessive precipitation forecast ({round(forecast_rain, 1)} mm over next 72 hrs). High waterlogging risk."
            weather_action = "Open field drainage outlets immediately and suspend all pesticide and nitrogen applications."
            supporting_observations.append(weather_obs)
        elif wind > 25.0:
            weather_score = 70
            weather_obs = f"High wind velocity ({wind} km/h) risk of lodging or foliar tearing in taller crops."
            weather_action = "Provide earthing up or staking support if crop is at flowering/fruiting stage."
            supporting_observations.append(weather_obs)
        elif temp > 38.0:
            weather_score = 75
            weather_obs = f"Extreme thermal stress ({temp}°C) exceeding optimal enzyme kinetics threshold."
            weather_action = "Irrigate during cooler nighttime or dawn hours; consider light mulch to conserve soil moisture."
            supporting_observations.append(weather_obs)
            
        # 4. Water Stress Risk
        water_score = 20
        water_obs = "Soil moisture is adequate for current transpirational demand."
        water_action = "Maintain regular irrigation schedule."
        
        if soil_moisture == "Deficit" or (forecast_rain < 2.0 and temp > 34.0):
            water_score = 70
            water_obs = "High potential evapotranspiration with minimal precipitation replenishment."
            water_action = "Schedule early morning drip or furrow irrigation cycle to prevent temporary wilting."
            supporting_observations.append(water_obs)
        elif forecast_rain > 25.0 or soil_moisture == "Waterlogged":
            water_score = 65
            water_obs = "Soil saturation risk due to accumulation of excess surface water."
            water_action = "Ensure field drainage ditches are desilted and clear of weeds."
            supporting_observations.append(water_obs)
            
        # 5. Nutrient Stress Risk
        nutrient_score = 20
        nutrient_obs = "No visible chlorosis or deficiency patterns recorded."
        nutrient_action = "Apply basal/split doses aligned with recommended package of practices (POP)."
        
        if growth_stage in ["Tillering", "Vegetative", "Flowering"] and forecast_rain > 20:
            nutrient_score = 55
            nutrient_obs = "High rainfall can cause rapid nitrogen and potassium leaching below effective root zone."
            nutrient_action = "Split fertilizer applications; avoid top-dressing immediately prior to forecasted rain events."
            supporting_observations.append(nutrient_obs)
            
        # Weights for composite risk score
        overall_score = int(
            disease_score * 0.35 +
            pest_score * 0.20 +
            weather_score * 0.20 +
            water_score * 0.15 +
            nutrient_score * 0.10
        )
        
        def score_to_level(s: int) -> str:
            if s >= 75:
                return "CRITICAL"
            elif s >= 50:
                return "HIGH"
            elif s >= 30:
                return "MODERATE"
            return "LOW"
            
        overall_level = score_to_level(overall_score)
        
        explanation = (
            f"Overall crop risk is {overall_level} (Score: {overall_score}/100) for {crop_name} ({growth_stage} stage). "
            f"Primary risk drivers: {disease_obs} {weather_obs}"
        )
        
        return {
            "overall_risk_level": overall_level,
            "overall_risk_score": overall_score,
            "disease_risk": {
                "name": "Disease Infection & Spread",
                "level": score_to_level(disease_score),
                "score": disease_score,
                "observation": disease_obs,
                "action": disease_action
            },
            "pest_risk": {
                "name": "Pest & Vector Pressure",
                "level": score_to_level(pest_score),
                "score": pest_score,
                "observation": pest_obs,
                "action": pest_action
            },
            "weather_risk": {
                "name": "Meteorological Extremes",
                "level": score_to_level(weather_score),
                "score": weather_score,
                "observation": weather_obs,
                "action": weather_action
            },
            "water_stress_risk": {
                "name": "Hydrological / Moisture Stress",
                "level": score_to_level(water_score),
                "score": water_score,
                "observation": water_obs,
                "action": water_action
            },
            "nutrient_stress_risk": {
                "name": "Nutrient Deficiency & Leaching",
                "level": score_to_level(nutrient_score),
                "score": nutrient_score,
                "observation": nutrient_obs,
                "action": nutrient_action
            },
            "explanation": explanation,
            "supporting_observations": supporting_observations,
            "confidence_level": "High (Multi-variable agronomic telemetry)" if weather_data else "Moderate (Field estimate)",
            "data_source": "Open-Meteo Sensor Stream + Agronomic Vulnerability Models",
            "timestamp": datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC")
        }
