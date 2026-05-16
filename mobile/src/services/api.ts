import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE } from '../constants';

class ApiService {
  private async getHeaders() {
    const token = await AsyncStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers = await this.getHeaders();
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: { ...headers, ...(options.headers as any) },
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || `HTTP ${response.status}`);
    }
    return data;
  }

  // Auth
  async login(email: string, password: string) {
    const data = await this.request<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (data.token) await AsyncStorage.setItem('token', data.token);
    return data;
  }

  async signup(name: string, email: string, password: string) {
    const data = await this.request<any>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    if (data.token) await AsyncStorage.setItem('token', data.token);
    return data;
  }

  async getMe() {
    return this.request<any>('/auth/me');
  }

  async updateProfile(updates: any) {
    return this.request<any>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async logout() {
    await AsyncStorage.removeItem('token');
  }

  // Events
  async getEvents(params?: { year?: number; month?: number; date?: string }) {
    const query = params
      ? '?' + Object.entries(params).map(([k, v]) => `${k}=${v}`).join('&')
      : '';
    return this.request<any>(`/events${query}`);
  }

  async getTodayEvents() {
    return this.request<any>('/events/today');
  }

  async getUpcoming() {
    return this.request<any>('/events/upcoming');
  }

  async getEvent(id: string) {
    return this.request<any>(`/events/${id}`);
  }

  async createEvent(event: any) {
    return this.request<any>('/events', { method: 'POST', body: JSON.stringify(event) });
  }

  async updateEvent(id: string, updates: any) {
    return this.request<any>(`/events/${id}`, { method: 'PUT', body: JSON.stringify(updates) });
  }

  async deleteEvent(id: string) {
    return this.request<any>(`/events/${id}`, { method: 'DELETE' });
  }

  async markComplete(id: string) {
    return this.request<any>(`/events/${id}/complete`, { method: 'PATCH' });
  }

  // AI
  async parseCommand(prompt: string) {
    return this.request<any>('/ai/parse-command', {
      method: 'POST',
      body: JSON.stringify({ prompt }),
    });
  }

  async getAIHistory() {
    return this.request<any>('/ai/history');
  }

  async getInsights() {
    return this.request<any>('/ai/insights');
  }

  // Analytics
  async getAnalytics(days = 30) {
    return this.request<any>(`/analytics?days=${days}`);
  }

  async getDashboard() {
    return this.request<any>('/analytics/dashboard');
  }

  // Notifications
  async getNotifications() {
    return this.request<any>('/notifications');
  }

  async getUpcomingNotifications() {
    return this.request<any>('/notifications/upcoming');
  }
}

export default new ApiService();
