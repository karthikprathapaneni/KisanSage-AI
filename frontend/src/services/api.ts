export const getApiBase = (): string => {
  if (typeof window === 'undefined') return '/api';
  const saved = localStorage.getItem('kisansage_api_base');
  if (saved && saved.trim()) return saved.trim().replace(/\/$/, '');

  const envApiBase = import.meta.env.VITE_API_BASE_URL;
  if (envApiBase && envApiBase.trim()) return envApiBase.trim().replace(/\/$/, '');

  // If running inside Android Emulator or Capacitor Native App
  if (
    window.location.protocol === 'capacitor:' ||
    window.location.protocol === 'ionic:' ||
    (window.location.hostname === 'localhost' && /Android/i.test(navigator.userAgent))
  ) {
    // 10.0.2.2 maps directly to host PC localhost from Android emulator
    return 'http://10.0.2.2:8000/api';
  }

  return '/api';
};

export const resolveBackendUrl = (path: string): string => {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  const apiBase = getApiBase();
  if (/^https?:\/\//i.test(apiBase)) {
    const origin = apiBase.replace(/\/api(?:\/v1)?\/?$/, '');
    return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
  }
  return path;
};

export const setApiBase = (url: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('kisansage_api_base', url);
  }
};

const API_BASE = {
  toString() {
    return getApiBase();
  }
};

export const api = {
  // Farms
  async getFarms() {
    const res = await fetch(`${API_BASE}/farms`);
    if (!res.ok) throw new Error('Failed to fetch farms');
    return res.json();
  },
  async createFarm(data: any) {
    const res = await fetch(`${API_BASE}/farms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to create farm');
    return res.json();
  },

  // Crops
  async getCrops(farmId?: number) {
    const url = farmId ? `${API_BASE}/crops?farm_id=${farmId}` : `${API_BASE}/crops`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch crops');
    return res.json();
  },
  async createCrop(data: any) {
    const res = await fetch(`${API_BASE}/crops`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to add crop');
    return res.json();
  },
  async getCropTimeline(cropId: number) {
    const res = await fetch(`${API_BASE}/crops/${cropId}/timeline`);
    if (!res.ok) throw new Error('Failed to fetch crop timeline');
    return res.json();
  },

  // Weather & Risk
  async getWeather(lat?: number, lon?: number, locName?: string) {
    let url = `${API_BASE}/weather`;
    const params = new URLSearchParams();
    if (lat !== undefined) params.append('latitude', lat.toString());
    if (lon !== undefined) params.append('longitude', lon.toString());
    if (locName) params.append('location_name', locName);
    if (params.toString()) url += `?${params.toString()}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch weather');
    return res.json();
  },
  async assessRisk(payload: any) {
    const res = await fetch(`${API_BASE}/risk/assess`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to calculate risk intelligence');
    return res.json();
  },

  // AI Crop Doctor
  async checkImageQuality(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/crop/check-image-quality`, {
      method: 'POST',
      body: formData
    });
    if (!res.ok) throw new Error('Failed to check image quality');
    return res.json();
  },
  async analyzeCrop(formData: FormData) {
    const res = await fetch(`${API_BASE}/crop/analyze`, {
      method: 'POST',
      body: formData
    });
    if (!res.ok) {
      let detail = 'Crop analysis failed';
      try {
        const err = await res.json();
        detail = err.detail || err.message || detail;
      } catch (e) {}
      throw new Error(detail);
    }
    return res.json();
  },
  async getObservations(cropId?: number) {
    const url = cropId ? `${API_BASE}/crop/observations?crop_id=${cropId}` : `${API_BASE}/crop/observations`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch observations');
    return res.json();
  },
  async getObservationById(id: number) {
    const res = await fetch(`${API_BASE}/crop/observations/${id}`);
    if (!res.ok) throw new Error('Failed to fetch observation details');
    return res.json();
  },

  // Assistant Chat
  async sendChatMessage(payload: {
    message: string;
    language: string;
    crop_id?: number;
    observation_id?: number;
    conversation_history?: any[];
  }) {
    const res = await fetch(`${API_BASE}/chat/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Assistant communication failed');
    return res.json();
  },

  // Tasks
  async getTasks(cropId?: number) {
    const url = cropId ? `${API_BASE}/tasks?crop_id=${cropId}` : `${API_BASE}/tasks`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch tasks');
    return res.json();
  },
  async createTask(data: any) {
    const res = await fetch(`${API_BASE}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to create task');
    return res.json();
  },
  async updateTask(id: number, data: any) {
    const res = await fetch(`${API_BASE}/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to update task');
    return res.json();
  },
  async deleteTask(id: number) {
    const res = await fetch(`${API_BASE}/tasks/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete task');
    return true;
  },

  // Expenses & Cost
  async getExpenses(cropId?: number) {
    const url = cropId ? `${API_BASE}/expenses?crop_id=${cropId}` : `${API_BASE}/expenses`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch expenses');
    return res.json();
  },
  async createExpense(data: any) {
    const res = await fetch(`${API_BASE}/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to log expense');
    return res.json();
  },
  async getExpenseSummary(cropId?: number) {
    const url = cropId ? `${API_BASE}/expenses/summary?crop_id=${cropId}` : `${API_BASE}/expenses/summary`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch expense summary');
    return res.json();
  },

  // Reports
  async getReports() {
    const res = await fetch(`${API_BASE}/reports`);
    if (!res.ok) throw new Error('Failed to fetch reports');
    return res.json();
  },
  async generateReport(observationId: number) {
    const res = await fetch(`${API_BASE}/reports/generate/${observationId}`, {
      method: 'POST'
    });
    if (!res.ok) throw new Error('Failed to generate PDF report');
    return res.json();
  },

  // Knowledge & RAG
  async searchKnowledge(query: string, crop?: string) {
    let url = `${API_BASE}/knowledge/search?query=${encodeURIComponent(query)}`;
    if (crop) url += `&crop=${encodeURIComponent(crop)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to search knowledge base');
    return res.json();
  },
  async getKnowledgeDocs() {
    const res = await fetch(`${API_BASE}/knowledge/documents`);
    if (!res.ok) throw new Error('Failed to list knowledge documents');
    return res.json();
  },

  // Research Evaluation
  async getEvaluationMetrics() {
    const res = await fetch(`${API_BASE}/evaluation/metrics`);
    if (!res.ok) throw new Error('Failed to load evaluation metrics');
    return res.json();
  },
  async runLiveBenchmark() {
    const res = await fetch(`${API_BASE}/evaluation/run-benchmark`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to run benchmark');
    return res.json();
  },

  // Demo Dataset Seeding
  async getDemoStatus() {
    const res = await fetch(`${API_BASE}/demo/status`);
    if (!res.ok) throw new Error('Failed to fetch demo dataset status');
    return res.json();
  },
  async seedDemoData(reset: boolean = false) {
    const res = await fetch(`${API_BASE}/demo/seed?reset=${reset}`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to load demo datasets');
    return res.json();
  }
};
