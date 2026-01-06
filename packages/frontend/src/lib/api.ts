import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const refreshToken = localStorage.getItem('refreshToken');
      
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_URL}/auth/refresh`, {
            refreshToken,
          });
          
          const { accessToken, refreshToken: newRefreshToken } = response.data.data;
          
          localStorage.setItem('accessToken', accessToken);
          localStorage.setItem('refreshToken', newRefreshToken);
          
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        } catch {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
        }
      }
    }
    
    return Promise.reject(error);
  }
);

// API methods
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (data: { email: string; password: string; firstName: string; lastName: string }) =>
    api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  refresh: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post('/auth/change-password', data),
};

export const projectsAPI = {
  list: (params?: { page?: number; limit?: number; status?: string; search?: string }) =>
    api.get('/projects', { params }),
  get: (id: string) => api.get(`/projects/${id}`),
  create: (data: { name: string; description?: string }) =>
    api.post('/projects', data),
  update: (id: string, data: Partial<{ name: string; description: string; status: string }>) =>
    api.patch(`/projects/${id}`, data),
  delete: (id: string) => api.delete(`/projects/${id}`),
  duplicate: (id: string, name?: string) =>
    api.post(`/projects/${id}/duplicate`, { name }),
  share: (id: string, email: string, permission?: string) =>
    api.post(`/projects/${id}/share`, { email, permission }),
  removeShare: (projectId: string, userId: string) =>
    api.delete(`/projects/${projectId}/share/${userId}`),
};

export const designsAPI = {
  list: (projectId: string, params?: { page?: number; limit?: number; type?: string }) =>
    api.get(`/designs/project/${projectId}`, { params }),
  get: (id: string) => api.get(`/designs/${id}`),
  create: (data: { projectId: string; name: string; type: string; templateId?: string }) =>
    api.post('/designs', data),
  update: (id: string, data: any) => api.patch(`/designs/${id}`, data),
  delete: (id: string) => api.delete(`/designs/${id}`),
  duplicate: (id: string, name?: string, targetProjectId?: string) =>
    api.post(`/designs/${id}/duplicate`, { name, targetProjectId }),
  getStatistics: (id: string) => api.get(`/designs/${id}/statistics`),
  
  // Floors
  addFloor: (designId: string, data: { name: string; level: number; height?: number }) =>
    api.post(`/designs/${designId}/floors`, data),
  updateFloor: (designId: string, floorId: string, data: any) =>
    api.patch(`/designs/${designId}/floors/${floorId}`, data),
  deleteFloor: (designId: string, floorId: string) =>
    api.delete(`/designs/${designId}/floors/${floorId}`),
  
  // Rooms
  addRoom: (designId: string, data: any) =>
    api.post(`/designs/${designId}/rooms`, data),
  updateRoom: (designId: string, roomId: string, data: any) =>
    api.patch(`/designs/${designId}/rooms/${roomId}`, data),
  deleteRoom: (designId: string, roomId: string) =>
    api.delete(`/designs/${designId}/rooms/${roomId}`),
};

export const landPlansAPI = {
  list: (projectId: string, params?: { page?: number; limit?: number }) =>
    api.get(`/land-plans/project/${projectId}`, { params }),
  get: (id: string) => api.get(`/land-plans/${id}`),
  create: (data: any) => api.post('/land-plans', data),
  update: (id: string, data: any) => api.patch(`/land-plans/${id}`, data),
  delete: (id: string) => api.delete(`/land-plans/${id}`),
  updateTopography: (id: string, data: any) =>
    api.patch(`/land-plans/${id}/topography`, data),
  analyzeSlope: (id: string) =>
    api.post(`/land-plans/${id}/analyze-slope`),
  updateDrainage: (id: string, data: any) =>
    api.patch(`/land-plans/${id}/drainage`, data),
  updateUtilities: (id: string, data: any) =>
    api.patch(`/land-plans/${id}/utilities`, data),
  updateCompliance: (id: string, data: any) =>
    api.patch(`/land-plans/${id}/compliance`, data),
  updateFoundation: (id: string, data: any) =>
    api.patch(`/land-plans/${id}/foundation`, data),
  getSoilRecommendations: (id: string) =>
    api.get(`/land-plans/${id}/soil-recommendations`),
};

export const gardenPlansAPI = {
  list: (projectId: string, params?: { page?: number; limit?: number }) =>
    api.get(`/garden-plans/project/${projectId}`, { params }),
  get: (id: string) => api.get(`/garden-plans/${id}`),
  create: (data: any) => api.post('/garden-plans', data),
  update: (id: string, data: any) => api.patch(`/garden-plans/${id}`, data),
  delete: (id: string) => api.delete(`/garden-plans/${id}`),
  addPlant: (id: string, data: any) =>
    api.post(`/garden-plans/${id}/plants`, data),
  updatePlant: (planId: string, plantId: string, data: any) =>
    api.patch(`/garden-plans/${planId}/plants/${plantId}`, data),
  removePlant: (planId: string, plantId: string) =>
    api.delete(`/garden-plans/${planId}/plants/${plantId}`),
  addHardscape: (id: string, data: any) =>
    api.post(`/garden-plans/${id}/hardscapes`, data),
  addWaterFeature: (id: string, data: any) =>
    api.post(`/garden-plans/${id}/water-features`, data),
  calculateSunlight: (id: string, data: any) =>
    api.post(`/garden-plans/${id}/calculate-sunlight`, data),
  generateMaintenanceSchedule: (id: string) =>
    api.get(`/garden-plans/${id}/maintenance-schedule`),
};

export const templatesAPI = {
  list: (params?: { category?: string; style?: string; page?: number; limit?: number }) =>
    api.get('/templates', { params }),
  get: (id: string) => api.get(`/templates/${id}`),
};

export const plantsAPI = {
  list: (params?: { category?: string; search?: string; page?: number; limit?: number }) =>
    api.get('/plants', { params }),
  get: (id: string) => api.get(`/plants/${id}`),
  search: (query: string) => api.get('/plants/search', { params: { q: query } }),
};

export const materialsAPI = {
  list: (params?: { category?: string }) =>
    api.get('/materials', { params }),
  get: (id: string) => api.get(`/materials/${id}`),
};

export const furnitureAPI = {
  list: (params?: { category?: string }) =>
    api.get('/furniture', { params }),
  get: (id: string) => api.get(`/furniture/${id}`),
};

export const pdfExportAPI = {
  floorPlan: (designId: string) =>
    api.get(`/pdf/floor-plan/${designId}`, { responseType: 'blob' }),
  gardenPlan: (gardenPlanId: string) =>
    api.get(`/pdf/garden/${gardenPlanId}`, { responseType: 'blob' }),
  projectReport: (projectId: string) =>
    api.get(`/pdf/project-report/${projectId}`, { responseType: 'blob' }),
  costEstimate: (data: any) =>
    api.post('/pdf/cost-estimate', data, { responseType: 'blob' }),
};

// Helper to download PDF blob
export const downloadPdf = (blob: Blob, filename: string) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};
