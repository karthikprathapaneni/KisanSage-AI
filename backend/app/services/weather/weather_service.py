import datetime
import requests
from typing import Dict, Any, List
from backend.app.core.config import settings

WMO_CODE_MAP = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Slight snow fall",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail"
}

class WeatherService:
    @staticmethod
    def get_weather(latitude: float = None, longitude: float = None, location_name: str = None) -> Dict[str, Any]:
        lat = latitude if latitude is not None else settings.DEFAULT_LATITUDE
        lon = longitude if longitude is not None else settings.DEFAULT_LONGITUDE
        loc = location_name or settings.DEFAULT_LOCATION_NAME
        
        url = "https://api.open-meteo.com/v1/forecast"
        params = {
            "latitude": lat,
            "longitude": lon,
            "current": "temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,is_day",
            "daily": "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max",
            "timezone": "auto"
        }
        
        if not settings.OFFLINE_MODE:
            try:
                res = requests.get(url, params=params, timeout=2.5)
                if res.status_code == 200:
                    data = res.json()
                    return WeatherService._format_weather_data(data, loc, lat, lon, is_live=True)
            except Exception:
                pass
            
        return WeatherService._get_fallback_weather(loc, lat, lon)

    @staticmethod
    def _format_weather_data(data: Dict[str, Any], location_name: str, lat: float, lon: float, is_live: bool) -> Dict[str, Any]:
        curr = data.get("current", {})
        daily = data.get("daily", {})
        
        code = curr.get("weather_code", 0)
        temp = curr.get("temperature_2m", 28.5)
        humidity = int(curr.get("relative_humidity_2m", 72))
        rainfall = curr.get("precipitation", 0.0)
        wind = curr.get("wind_speed_10m", 11.0)
        is_day = bool(curr.get("is_day", 1))
        
        # Parse 7-day forecast
        forecast_list = []
        dates = daily.get("time", [])
        max_temps = daily.get("temperature_2m_max", [])
        min_temps = daily.get("temperature_2m_min", [])
        precips = daily.get("precipitation_sum", [])
        precip_probs = daily.get("precipitation_probability_max", [])
        codes = daily.get("weather_code", [])
        winds = daily.get("wind_speed_10m_max", [])
        
        for i in range(min(7, len(dates))):
            d_code = codes[i] if i < len(codes) else 0
            forecast_list.append({
                "date": dates[i],
                "max_temp_c": round(max_temps[i], 1) if i < len(max_temps) else 32.0,
                "min_temp_c": round(min_temps[i], 1) if i < len(min_temps) else 22.0,
                "precipitation_sum_mm": round(precips[i], 1) if i < len(precips) else 0.0,
                "precipitation_probability_percent": int(precip_probs[i]) if i < len(precip_probs) and precip_probs[i] is not None else 10,
                "weather_code": d_code,
                "weather_description": WMO_CODE_MAP.get(d_code, "Partly Cloudy"),
                "wind_speed_max_kmh": round(winds[i], 1) if i < len(winds) else 12.0
            })
            
        # Agricultural interpretations
        advisories = WeatherService._generate_agri_advisories(temp, humidity, rainfall, wind, forecast_list)
        
        return {
            "location_name": location_name,
            "latitude": lat,
            "longitude": lon,
            "current": {
                "temperature_c": round(temp, 1),
                "humidity_percent": humidity,
                "rainfall_mm": round(rainfall, 1),
                "wind_speed_kmh": round(wind, 1),
                "weather_code": code,
                "weather_description": WMO_CODE_MAP.get(code, "Clear Sky"),
                "is_day": is_day,
                "timestamp": datetime.datetime.utcnow().isoformat() + "Z"
            },
            "forecast": forecast_list,
            "advisories": advisories,
            "source": "Open-Meteo Global Forecasting API" if is_live else "Cached Meteorological Norms (Offline Mode)",
            "timestamp": datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC")
        }

    @staticmethod
    def _generate_agri_advisories(temp: float, humidity: int, rainfall: float, wind: float, forecast: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        advisories = []
        
        # Spraying advisory
        if wind > 18.0:
            advisories.append({
                "advisory_type": "Spraying",
                "severity": "Warning",
                "message": f"High wind speed ({wind} km/h) detected.",
                "action_suggested": "Avoid foliar spraying today to prevent spray drift and chemical loss."
            })
        elif any(f.get("precipitation_sum_mm", 0) > 8.0 for f in forecast[:2]):
            advisories.append({
                "advisory_type": "Spraying",
                "severity": "Warning",
                "message": "Rainfall (>8mm) forecast within the next 48 hours.",
                "action_suggested": "Delay pesticide or fungicide spraying to avoid rain wash-off, or use a sticker/spreader adjuvant if urgent."
            })
        else:
            advisories.append({
                "advisory_type": "Spraying",
                "severity": "Info",
                "message": "Favorable spraying window in morning (07:00 - 10:00) with calm wind conditions.",
                "action_suggested": "Ideal window for scheduled nutritional or biological foliar applications."
            })

        # Fungal disease alert based on humidity and temp
        if humidity >= 75 and 22 <= temp <= 32:
            advisories.append({
                "advisory_type": "DiseaseRisk",
                "severity": "Alert",
                "message": f"Warm temperatures ({temp}°C) coupled with high relative humidity ({humidity}%) create prime conditions for fungal spore germination.",
                "action_suggested": "Scout lower canopy for early spots, sheath blight, or powdery mildew. Avoid evening furrow flooding."
            })
            
        # Irrigation & Drainage advisory
        upcoming_rain = sum(f.get("precipitation_sum_mm", 0) for f in forecast[:3])
        if upcoming_rain > 20:
            advisories.append({
                "advisory_type": "Irrigation",
                "severity": "Alert",
                "message": f"Significant rainfall expected ({round(upcoming_rain, 1)} mm over next 3 days).",
                "action_suggested": "Suspend scheduled irrigation immediately and clear field drainage channels to prevent waterlogging."
            })
        elif temp > 36:
            advisories.append({
                "advisory_type": "Irrigation",
                "severity": "Warning",
                "message": f"High daytime temperature ({temp}°C) indicates elevated evapotranspiration rate.",
                "action_suggested": "Provide light, frequent irrigation during early morning hours to mitigate heat stress."
            })
        else:
            advisories.append({
                "advisory_type": "Irrigation",
                "severity": "Info",
                "message": "Soil moisture loss is moderate under current conditions.",
                "action_suggested": "Maintain standard scheduled irrigation as per crop growth stage."
            })

        return advisories

    @staticmethod
    def _get_fallback_weather(location_name: str, lat: float, lon: float) -> Dict[str, Any]:
        today = datetime.date.today()
        forecast = []
        for i in range(7):
            d = today + datetime.timedelta(days=i)
            forecast.append({
                "date": d.isoformat(),
                "max_temp_c": 32.5 + (i % 3) * 0.5,
                "min_temp_c": 23.0 - (i % 2) * 0.4,
                "precipitation_sum_mm": 2.0 if i == 2 else 0.0,
                "precipitation_probability_percent": 30 if i == 2 else 10,
                "weather_code": 2 if i % 2 == 0 else 1,
                "weather_description": "Partly cloudy" if i % 2 == 0 else "Mainly clear",
                "wind_speed_max_kmh": 12.5
            })
            
        advisories = WeatherService._generate_agri_advisories(29.0, 72, 0.0, 11.5, forecast)
        
        return {
            "location_name": location_name,
            "latitude": lat,
            "longitude": lon,
            "current": {
                "temperature_c": 29.4,
                "humidity_percent": 72,
                "rainfall_mm": 0.0,
                "wind_speed_kmh": 11.2,
                "weather_code": 1,
                "weather_description": "Mainly clear (Offline Cached Baseline)",
                "is_day": True,
                "timestamp": datetime.datetime.utcnow().isoformat() + "Z"
            },
            "forecast": forecast,
            "advisories": advisories,
            "source": "Offline Baseline (Network connection not established)",
            "timestamp": datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC")
        }
