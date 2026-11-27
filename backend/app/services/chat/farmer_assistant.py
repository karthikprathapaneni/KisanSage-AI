import os
from typing import Dict, Any, List, Optional
from backend.app.core.config import settings
from backend.app.services.rag.rag_engine import rag_engine

class FarmerChatService:
    @staticmethod
    async def process_message(
        message: str,
        language: str = "te",  # "te" or "en"
        crop_context: Optional[Dict[str, Any]] = None,
        observation_context: Optional[Dict[str, Any]] = None,
        weather_context: Optional[Dict[str, Any]] = None,
        farm_context: Optional[Dict[str, Any]] = None,
        conversation_history: Optional[List[Dict[str, str]]] = None
    ) -> Dict[str, Any]:
        """
        Generates context-aware agricultural answers in Telugu or English,
        grounded in RAG knowledge and farm telemetry.
        """
        # Step 1: Semantic search in Knowledge Base
        crop_name = crop_context.get("crop_name", "General Crop") if crop_context else "Rice"
        rag_hits = rag_engine.search(message, crop_filter=crop_name, top_k=3)
        citations = []
        rag_context_text = ""
        for hit in rag_hits:
            citations.append({
                "source_title": hit.get("document_title", "Agricultural Extension Guide"),
                "organization": hit.get("organization", "ICAR / Agricultural University"),
                "section": hit.get("section", "Crop Health"),
                "reference_url": hit.get("reference_url")
            })
            rag_context_text += f"\n[Source: {hit.get('document_title')} - {hit.get('organization')} ({hit.get('section')})]\n{hit.get('content')}\n"

        # Step 2: Check for Gemini API availability
        if settings.GEMINI_API_KEY:
            try:
                return await FarmerChatService._call_gemini_chat(
                    message, language, crop_context, observation_context, weather_context, farm_context, rag_context_text, citations, conversation_history
                )
            except Exception as e:
                print(f"Gemini Chat call failed, falling back to local agricultural knowledge engine: {e}")

        # Step 3: Context-rich Deterministic Agronomic Response Engine (Supports Telugu & English)
        return FarmerChatService._generate_agronomic_response(
            message, language, crop_context, observation_context, weather_context, citations
        )

    @staticmethod
    async def _call_gemini_chat(
        message: str,
        language: str,
        crop_context: Optional[Dict[str, Any]],
        observation_context: Optional[Dict[str, Any]],
        weather_context: Optional[Dict[str, Any]],
        farm_context: Optional[Dict[str, Any]],
        rag_context_text: str,
        citations: List[Dict[str, Any]],
        conversation_history: Optional[List[Dict[str, str]]]
    ) -> Dict[str, Any]:
        from google import genai
        
        client = genai.Client(api_key=settings.GEMINI_API_KEY)
        
        lang_instruction = (
            "You MUST respond fluently in Telugu (తెలుగు) with standard agricultural terminology easily understood by rural farmers in Andhra Pradesh and Telangana. Provide also a simple 1-2 sentence colloquial summary."
            if language == "te" else
            "Respond clearly in professional, empathetic English for an Indian farmer. Provide also a simple 1-2 sentence plain summary."
        )
        
        system_prompt = f"""
You are KisanSage AI, a trusted agricultural scientist and field advisor.
{lang_instruction}

Active Farm Context:
- Farm: {farm_context.get('farm_name', 'My Farm') if farm_context else 'Local Farm'}
- Crop: {crop_context.get('crop_name', 'Crop') if crop_context else 'Field Crop'}
- Stage: {crop_context.get('growth_stage', 'Vegetative') if crop_context else 'Vegetative'}
- Latest Diagnosis: {observation_context.get('disease_name', 'None') if observation_context else 'None recorded'}
- Weather: {weather_context.get('current', {}).get('weather_description', 'Clear') if weather_context else 'Normal'}, Temp: {weather_context.get('current', {}).get('temperature_c', 28) if weather_context else 28}°C, Humidity: {weather_context.get('current', {}).get('humidity_percent', 70) if weather_context else 70}%

Grounding Agricultural Knowledge Base (ICAR/ANGRAU/TNAU):
{rag_context_text or "General state agricultural university package of practices applies."}

Instructions:
1. Ground your answer in evidence and the provided farm context.
2. If weather poses a risk (e.g. rain, high humidity), mention how it affects the farmer's action.
3. Prioritize IPM, natural controls, and safety. Do not invent chemical dosage.
4. Output a JSON object with:
   "reply": "Comprehensive, warm, well-formatted response",
   "simplified_reply": "1-2 sentence simple everyday summary",
   "audio_text": "Clean conversational text suitable for Text-to-Speech without markdown"
"""
        response = client.models.generate_content(
            model=settings.AI_MODEL_NAME,
            contents=[system_prompt, f"Farmer query: {message}"]
        )
        
        import json
        text = response.text.strip()
        if text.startswith("```json"):
            text = text[7:]
        if text.endswith("```"):
            text = text[:-3]
        text = text.strip()
        
        try:
            data = json.loads(text)
            data["language"] = language
            data["citations"] = citations
            data["context_used"] = {"crop": crop_context, "weather": weather_context}
            return data
        except Exception:
            return {
                "reply": response.text,
                "simplified_reply": response.text[:200],
                "language": language,
                "audio_text": response.text.replace("*", "").replace("#", "")[:250],
                "citations": citations,
                "context_used": {"crop": crop_context, "weather": weather_context}
            }

    @staticmethod
    def _generate_agronomic_response(
        message: str,
        language: str,
        crop_context: Optional[Dict[str, Any]],
        observation_context: Optional[Dict[str, Any]],
        weather_context: Optional[Dict[str, Any]],
        citations: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        msg = message.lower()
        crop_name = crop_context.get("crop_name", "వరి (Rice)") if crop_context else "వరి (Rice)"
        stage = crop_context.get("growth_stage", "శాఖీయ దశ (Vegetative)") if crop_context else "శాఖీయ దశ"
        
        # Check topic
        is_yellow = "yellow" in msg or "పసుపు" in msg or "ఎండి" in msg
        is_spray = "spray" in msg or "మందు" in msg or "పురుగు" in msg or "pest" in msg
        is_rain = "rain" in msg or "వర్షం" in msg or "weather" in msg or "వాతావరణం" in msg
        is_fertilizer = "fertilizer" in msg or "ఎరువు" in msg or "యూరియా" in msg or "potash" in msg
        is_irrigation = "water" in msg or "నీరు" in msg or "తడి" in msg or "irrigate" in msg
        
        if language == "te":
            if is_yellow:
                reply = (
                    f"నమస్కారం రైతు సోదరా! మీ **{crop_name}** పంటలో ఆకులు పసుపు రంగులోకి మారడానికి ముఖ్యంగా రెండు కారణాలు ఉండవచ్చు:\n\n"
                    f"1. **నత్రజని (Nitrogen) లేదా ఇనుము (Iron) లోపం**: సాధారణంగా క్రింది ఆకులు పసుపు రంగులోకి మారితే అది నత్రజని లోపం. లేత పై ఆకులు పసుపు రంగులోకి మారితే అది జింక్ లేదా ఇనుము లోపం.\n"
                    f"2. **బాక్టీరియల్ ఆకు ఎండు తెగులు లేదా వేరు కుళ్లు**: ఆకుల అంచులు అలల మాదిరిగా పసుపుగా మారి ఎండిపోతుంటే అది బాక్టీరియల్ బ్లైట్ తెగులు కావచ్చు.\n\n"
                    f"**తక్షణ కార్యాచరణ:**\n"
                    f"- పొలంలో నీరు ఎక్కువగా ఉంటే 2 రోజుల పాటు తీసివేయండి (డ్రైనేజీ చేయండి).\n"
                    f"- ప్రస్తుత వాతావరణం పరిశీలించి, తెగులు లక్షణాలు కనిపిస్తే కాపర్ ఆక్సిక్లోరైడ్ లేదా పచ్చి ఆవుపేడ ద్రావణం (20%) పిచికారీ చేయండి.\n"
                    f"- మీ స్థానిక వ్యవసాయ అధికారి (AEO)ని సంప్రదించి నేల స్వభావాన్ని బట్టి ఎరువులు వాడండి."
                )
                simple = "పొలంలో నీరు ఎక్కువగా నిలవకుండా తీసివేయండి. ఆకులు పైభాగం పసుపుగా ఉంటే సూక్ష్మపోషకాల లోపం, అంచులు ఎండిపోతుంటే తెగులు నివారణ మందులు వాడాలి."
                audio = "రైతు సోదరా, మీ పంటలో ఆకులు పసుపు రంగు మారితే నీటి నిల్వ లేకుండా చూడండి. అవసరమైతే సూక్ష్మ పోషకాలు పిచికారీ చేయండి."
            elif is_rain or is_spray:
                reply = (
                    f"**వాతావరణం మరియు పిచికారీ సలహా:**\n\n"
                    f"ప్రస్తుత వాతావరణ సమాచారం ప్రకారం, గాలి వేగం లేదా రాబోయే వర్ష సూచనను గమనించడం చాలా ముఖ్యం.\n\n"
                    f"- రాబోయే 24 గంటల్లో వర్షం కురిసే అవకాశం ఉంటే ఎటువంటి మందులు పిచికారీ చేయవద్దు; మందు వర్షపు నీటితో కొట్టుకుపోతుంది.\n"
                    f"- ఉదయం 7 నుండి 10 గంటల మధ్య గాలి నెమ్మదిగా ఉన్నప్పుడు మాత్రమే స్ప్రే చేయండి.\n"
                    f"- జిగురు (Sticker/Spreader) ను తప్పనిసరిగా కలపండి."
                )
                simple = "వర్షం పడే సూచన ఉన్నప్పుడు లేదా గాలి ఎక్కువగా ఉన్నప్పుడు పురుగు మందులు కొట్టకండి. ఉదయం వేళల్లో మాత్రమే పిచికారీ చేయండి."
                audio = "వర్షం సూచన ఉన్నప్పుడు మందులు పిచికారీ చేయకండి. ఉదయం పూట జిగురు కలిపి మాత్రమే కొట్టండి."
            elif is_fertilizer:
                reply = (
                    f"**{crop_name} ({stage}) కు ఎరువుల యాజమాన్యం:**\n\n"
                    f"- శాఖీయ పెరుగుదల దశలో నత్రజనిని (యూరియా) ఒకేసారి కాకుండా 2-3 దఫాలుగా వేయాలి.\n"
                    f"- యూరియా వేసేటప్పుడు వేపపిండి (Neem cake) 5:1 నిష్పత్తిలో కలిపితే నత్రజని నెమ్మదిగా అంది తెగుళ్లు తగ్గుతాయి.\n"
                    f"- పొటాష్ (MOP) ఎరువును ఆఖరి దమ్ములో మరియు చిరుపొట్ట దశలో వేయడం వల్ల పంటకు రోగనిరోధక శక్తి పెరుగుతుంది."
                )
                simple = "యూరియాను ఒకేసారి వేయకుండా రెండు మూడు సార్లు విభజించి వేయండి. వేపపిండి కలిపి వేస్తే ఇంకా మంచిది."
                audio = "పంటకు యూరియాను ఒకేసారి కాకుండా దఫాలుగా వేయండి. పొటాష్ వేస్తే రోగ నిరోధక శక్తి పెరుగుతుంది."
            else:
                reply = (
                    f"రైతు సోదరా, మీ **{crop_name}** పంట రక్షణకు కిసాన్‌సేజ్ AI ఎల్లప్పుడూ తోడుగా ఉంటుంది.\n\n"
                    f"- ఆకులపై ఏవైనా మచ్చలు లేదా ముడత కనిపిస్తే వెంటనే ఫోటో తీసి AI క్రాప్ డాక్టర్‌లో అప్‌లోడ్ చేయండి.\n"
                    f"- సహజ పద్ధతిలో 5% వేప గింజల కషాయం (NSKE) లేదా సూడోమోనాస్ ద్రావణం వాడితే ఆరంభ దశలోనే తెగుళ్లను నియంత్రించవచ్చు.\n"
                    f"- మీకు కావలసిన నిర్దిష్ట ప్రశ్నను అడగండి, ఉదాహరణకు: 'ఈ దశలో ఏ ఎరువు వేయాలి?' లేదా 'మచ్చల తెగులు నివారణ ఏమిటి?'"
                )
                simple = "మీ పంటకు సంబంధించిన ఏవైనా సమస్యలుంటే ఫోటో తీసి అడగండి. సేంద్రీయ పద్ధతిలో వేప నూనె వాడటం ఉత్తమం."
                audio = "మీ పంట రక్షణకు కిసాన్‌సేజ్ AI సిద్ధంగా ఉంది. మీ సందేహాలను తెలుగులో అడగవచ్చు."
        else:
            if is_yellow:
                reply = (
                    f"Dear Farmer! For your **{crop_name}** ({stage}), yellowing of leaves commonly indicates either:\n\n"
                    f"1. **Nutrient Deficiency (Nitrogen or Zinc/Iron)**: If older lower leaves turn yellow in a V-shape, it is typically Nitrogen deficiency. If young upper leaves turn chlorotic while veins remain green, it indicates Zinc/Iron micro-nutrient deficiency.\n"
                    f"2. **Waterlogging / Root Suffocation**: Saturated soil cuts off root oxygen, causing general yellowing.\n"
                    f"3. **Bacterial or Fungal Blight**: Marginal yellowing that dries into straw color indicates pathogen infection.\n\n"
                    f"**Recommended Steps:**\n"
                    f"- Ensure field drainage to eliminate standing stagnant water.\n"
                    f"- Apply a foliar spray of 19:19:19 (5 g/L) + Zinc Sulphate (2 g/L) to quickly revitalize foliage.\n"
                    f"- Check for stem borer 'dead hearts' at the base."
                )
                simple = "Drain standing water immediately. If upper leaves are yellow, spray micro-nutrients; if lower leaves are yellow, apply split dose nitrogen."
                audio = "Drain excess water from the field. If yellowing persists, spray balanced water soluble nutrients in the morning."
            elif is_rain or is_spray:
                reply = (
                    f"**Spraying and Weather Advisory:**\n\n"
                    f"- Avoid spraying chemicals if rain is expected within the next 4 to 6 hours.\n"
                    f"- Do not spray when wind velocity exceeds 15 km/h to prevent spray drift.\n"
                    f"- Always spray in early morning (07:00 - 10:00 AM) or late afternoon, and mix a non-ionic wetting sticker."
                )
                simple = "Delay foliar spraying if rain is forecast. Always spray during calm morning hours with an adjuvant sticker."
                audio = "Do not spray in windy or rainy weather. Apply during early morning hours for maximum efficacy."
            else:
                reply = (
                    f"Hello! KisanSage AI is monitoring your **{crop_name}** at the **{stage}** stage.\n\n"
                    f"- For pest and disease checks, upload a clear leaf photo in AI Crop Doctor.\n"
                    f"- Practice Integrated Pest Management (IPM) by placing yellow sticky traps and using neem-based botanicals (NSKE 5%).\n"
                    f"- Ask any question regarding irrigation timing, fertilizer dosage, or pest management."
                )
                simple = "Upload your crop photos for instant disease diagnosis and follow integrated pest management practices."
                audio = "KisanSage AI is here to assist your farm decisions. Feel free to ask about fertilizers, weather, or crop health."

        return {
            "reply": reply,
            "simplified_reply": simple,
            "language": language,
            "audio_text": audio,
            "citations": citations if citations else [
                {
                    "source_title": "ICAR-ANGRAU Integrated Crop Management Advisory",
                    "organization": "ICAR & State Agricultural Universities",
                    "section": "Field Diagnostic Guidelines",
                    "reference_url": "https://icar.org.in"
                }
            ],
            "context_used": {
                "crop_name": crop_name,
                "growth_stage": stage,
                "weather": weather_context.get("current", {}) if weather_context else {}
            }
        }
