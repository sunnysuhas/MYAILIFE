import axios from 'axios';
import Constants from 'expo-constants';

const BACKEND_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL || '';

const api = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Task APIs
export const taskAPI = {
  getAll: () => api.get('/tasks'),
  getById: (id: string) => api.get(`/tasks/${id}`),
  create: (data: any) => api.post('/tasks', data),
  update: (id: string, data: any) => api.patch(`/tasks/${id}`, data),
  delete: (id: string) => api.delete(`/tasks/${id}`),
};

// Activity APIs
export const activityAPI = {
  getAll: (date?: string) => api.get('/activities', { params: { date } }),
  create: (data: any) => api.post('/activities', data),
};

// Attendance APIs
export const attendanceAPI = {
  getAll: (params?: any) => api.get('/attendance', { params }),
  create: (data: any) => api.post('/attendance', data),
  getStats: (subjectId?: string) => api.get('/attendance/stats', { params: { subject_id: subjectId } }),
};

// Timetable APIs
export const timetableAPI = {
  get: () => api.get('/timetable'),
  create: (data: any) => api.post('/timetable', data),
  getToday: () => api.get('/timetable/today'),
};

// AI Agent APIs
export const aiAPI = {
  getMorningBriefing: () => api.get('/briefing/morning'),
  getNightReview: () => api.get('/review/night'),
};

export default api;
