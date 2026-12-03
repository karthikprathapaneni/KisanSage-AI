import React, { createContext, useContext, useState, useEffect } from 'react';
import { Farm, Crop, WeatherData, Language } from '../types';
import { api } from '../services/api';

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  farms: Farm[];
  activeFarm: Farm | null;
  setActiveFarm: (farm: Farm | null) => void;
  crops: Crop[];
  activeCrop: Crop | null;
  setActiveCrop: (crop: Crop | null) => void;
  weather: WeatherData | null;
  isDemoMode: boolean;
  setIsDemoMode: (val: boolean) => void;
  loading: boolean;
  refreshFarmsAndCrops: () => Promise<void>;
  t: (key: string) => string;
}

// Multilingual dictionary for Telugu & English
const translations: Record<Language, Record<string, string>> = {
  en: {
    app_title: 'KisanSage AI',
    app_subtitle: 'Precision Agriculture & Multimodal Crop Intelligence',
    nav_dashboard: 'Dashboard',
    nav_crop_doctor: 'AI Crop Doctor',
    nav_risk_intel: 'Crop Risk Intelligence',
    nav_weather: 'Weather & Field',
    nav_advisory: 'Smart Farming Advisory',
    nav_assistant: 'Voice Assistant',
    nav_my_farm: 'My Farm & Fields',
    nav_monitoring: 'Crop Monitoring',
    nav_knowledge: 'Knowledge Center',
    nav_reports: 'Reports & History',
    nav_examiner: 'Research / Examiner',
    nav_settings: 'Settings',
    good_morning: "Good morning! Let's keep your crops healthy.",
    welcome_sub: 'Real-time telemetry, AI multimodal diagnosis, and agronomic risk intelligence for your fields.',
    demo_mode_active: 'DEMO MODE — Active',
    live_mode_active: 'LIVE TELEMETRY',
    quick_diagnose: 'Diagnose Crop',
    ask_ai: 'Ask AI Assistant',
    check_weather: 'Field Weather',
    create_task: 'Add Task',
    my_farms: 'My Farms',
    active_crops: 'Active Crops',
    crop_health: 'Crop Health',
    today_risk: "Today's Risk",
    field_weather: 'Field Weather',
    pending_actions: 'Pending Actions',
    severity_high: 'High Severity',
    confidence: 'Confidence',
    switch_lang: 'తెలుగు లోకి మార్చండి'
  },
  te: {
    app_title: 'కిసాన్‌సేజ్ AI',
    app_subtitle: 'ఖచ్చితమైన వ్యవసాయం & AI పంట సంరక్షణ వేదిక',
    nav_dashboard: 'డాష్‌బోర్డ్',
    nav_crop_doctor: 'AI క్రాప్ డాక్టర్',
    nav_risk_intel: 'పంట ప్రమాద విశ్లేషణ',
    nav_weather: 'వాతావరణ నిఘా',
    nav_advisory: 'వ్యవసాయ సలహా మండలి',
    nav_assistant: 'రైతు మిత్ర వాయిస్ అసిస్టెంట్',
    nav_my_farm: 'నా పొలం & కమతాలు',
    nav_monitoring: 'పంట పర్యవేక్షణ',
    nav_knowledge: 'జ్ఞాన కేంద్రం (RAG)',
    nav_reports: 'నివేదికలు & చరిత్ర',
    nav_examiner: 'పరిశోధన / ఎగ్జామినర్ బోర్డ్',
    nav_settings: 'అమరికలు (Settings)',
    good_morning: 'నమస్కారం రైతు సోదరా! మీ పంటను ఆరోగ్యంగా ఉంచుకుందాం.',
    welcome_sub: 'మీ పొలం కోసం నిజ సమయ వాతావరణం, AI ఫోటో రోగ నిర్ధారణ మరియు శాస్త్రీయ రక్షణ సలహాలు.',
    demo_mode_active: 'డెమో మోడ్ — అమలులో ఉంది',
    live_mode_active: 'ప్రత్యక్ష సమాచారం (Live)',
    quick_diagnose: 'పంట వ్యాధి నిర్ధారణ',
    ask_ai: 'AI ని అడగండి',
    check_weather: 'వాతావరణం చూడండి',
    create_task: 'పనిని జోడించండి',
    my_farms: 'నా పొలాలు',
    active_crops: 'సాగులో ఉన్న పంటలు',
    crop_health: 'పంట ఆరోగ్యం',
    today_risk: 'నేటి ప్రమాద స్థాయి',
    field_weather: 'పొలం వాతావరణం',
    pending_actions: 'చేయవలసిన పనులు',
    severity_high: 'తీవ్రత ఎక్కువ',
    confidence: 'ఖచ్చితత్వం',
    switch_lang: 'Switch to English'
  }
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem('kisansage_lang') as Language) || 'en';
  });
  const [farms, setFarms] = useState<Farm[]>([]);
  const [activeFarm, setActiveFarm] = useState<Farm | null>(null);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [activeCrop, setActiveCrop] = useState<Crop | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isDemoMode, setIsDemoModeState] = useState<boolean>(() => {
    const saved = localStorage.getItem('kisansage_demo_mode');
    return saved !== null ? saved === 'true' : true;
  });
  const [loading, setLoading] = useState<boolean>(true);

  const setIsDemoMode = (val: boolean) => {
    setIsDemoModeState(val);
    localStorage.setItem('kisansage_demo_mode', val ? 'true' : 'false');
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('kisansage_lang', lang);
  };

  const t = (key: string): string => {
    return translations[language][key] || translations['en'][key] || key;
  };

  const refreshFarmsAndCrops = async () => {
    try {
      const farmsData = await api.getFarms();
      setFarms(farmsData);
      const validFarm = activeFarm && farmsData.some((f: Farm) => f.id === activeFarm.id) ? activeFarm : (farmsData[0] || null);
      if (validFarm) {
        setActiveFarm(validFarm);
      }

      if (validFarm) {
        const cropsData = await api.getCrops(validFarm.id);
        setCrops(cropsData);
        const validCrop = activeCrop && cropsData.some((c: Crop) => c.id === activeCrop.id) ? activeCrop : (cropsData[0] || null);
        if (validCrop) {
          setActiveCrop(validCrop);
        }
      }
    } catch (e) {
      console.error('Error refreshing farm data:', e);
    }
  };

  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      try {
        await refreshFarmsAndCrops();
        const weatherData = await api.getWeather();
        setWeather(weatherData);
      } catch (e) {
        console.error('Initial load error:', e);
      } finally {
        setLoading(false);
      }
    };
    initData();
  }, []);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        farms,
        activeFarm,
        setActiveFarm,
        crops,
        activeCrop,
        setActiveCrop,
        weather,
        isDemoMode,
        setIsDemoMode,
        loading,
        refreshFarmsAndCrops,
        t
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
