import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

// Get API URL from app config
const API_URL = Constants.expoConfig?.extra?.apiUrl || 'http://192.168.1.104:3000/api';

// Create axios instance
const api = axios.create({
    baseURL: API_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Debug logging for development
if (__DEV__) {
    console.log('API Base URL:', API_URL);
}

// Token management
const TOKEN_KEY = 'auth_token';

export const tokenManager = {
    async getToken() {
        try {
            return await SecureStore.getItemAsync(TOKEN_KEY);
        } catch (error) {
            console.error('Error getting token:', error);
            return null;
        }
    },

    async setToken(token) {
        try {
            await SecureStore.setItemAsync(TOKEN_KEY, token);
        } catch (error) {
            console.error('Error setting token:', error);
        }
    },

    async removeToken() {
        try {
            await SecureStore.deleteItemAsync(TOKEN_KEY);
        } catch (error) {
            console.error('Error removing token:', error);
        }
    },
};

// Request interceptor to add auth token
api.interceptors.request.use(
    async (config) => {
        if (__DEV__) {
            console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
            console.log('Request config:', config);
        }

        const token = await tokenManager.getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        if (__DEV__) {
            console.error('API Request Error:', error);
        }
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => {
        if (__DEV__) {
            console.log(`API Response: ${response.status} ${response.config.url}`);
        }
        return response;
    },
    async (error) => {
        if (__DEV__) {
            // Don't log 404 errors for guidance endpoints as they're expected for first-time users
            const is404 = error.response?.status === 404;
            const isGuidanceEndpoint = error.config?.url?.includes('/guidance/');

            if (!(is404 && isGuidanceEndpoint)) {
                console.error('API Response Error:', {
                    message: error.message,
                    response: error.response?.data,
                    status: error.response?.status,
                    url: error.config?.url
                });
            }
        }

        if (error.response?.status === 401) {
            // Token expired or invalid
            await tokenManager.removeToken();
            // You can trigger a logout action here
        }
        return Promise.reject(error);
    }
);

// API service functions
export const authAPI = {
    async register(userData) {
        const response = await api.post('/auth/register', userData);
        if (response.data.token) {
            await tokenManager.setToken(response.data.token);
        }
        return response.data;
    },

    async login(email, password) {
        const response = await api.post('/auth/login', { email, password });
        if (response.data.token) {
            await tokenManager.setToken(response.data.token);
        }
        return response.data;
    },

    async logout() {
        await tokenManager.removeToken();
    },

    async getProfile() {
        const response = await api.get('/auth/me');
        return response.data;
    },

    async updateProfile(profileData) {
        const response = await api.put('/auth/profile', profileData);
        return response.data;
    },

    async changePassword(passwordData) {
        const response = await api.put('/auth/change-password', passwordData);
        return response.data;
    },
};

export const chatAPI = {
    async getConversations(page = 1, limit = 10) {
        const response = await api.get('/chat/conversations', {
            params: { page, limit },
        });
        return response.data;
    },

    async createConversation(title, initialMessage) {
        const response = await api.post('/chat/conversations', {
            title,
            initialMessage,
        });
        return response.data;
    },

    async getConversation(conversationId) {
        const response = await api.get(`/chat/conversations/${conversationId}`);
        return response.data;
    },

    async sendMessage(conversationId, content) {
        const response = await api.post(`/chat/conversations/${conversationId}/messages`, {
            content,
        });
        return response.data;
    },

    async deleteConversation(conversationId) {
        const response = await api.delete(`/chat/conversations/${conversationId}`);
        return response.data;
    },

    async updateConversation(conversationId, title) {
        const response = await api.put(`/chat/conversations/${conversationId}`, {
            title,
        });
        return response.data;
    },
};

export const systemAPI = {
    async checkHealth() {
        const response = await api.get('/health');
        return response.data;
    },

    async getApiInfo() {
        const response = await api.get('/info');
        return response.data;
    },
};

export const gitaAPI = {
    async getDailyQuote() {
        const response = await api.get('/gita/daily');
        return response.data;
    },

    async getRandomQuote() {
        const response = await api.get('/gita/random');
        return response.data;
    },

    async getQuotesByChapter(chapter) {
        const response = await api.get(`/gita/chapter/${chapter}`);
        return response.data;
    },

    async searchQuotes(query) {
        const response = await api.get(`/gita/search?q=${encodeURIComponent(query)}`);
        return response.data;
    },

    async getAllQuotes(page = 1, limit = 10) {
        const response = await api.get(`/gita/quotes?page=${page}&limit=${limit}`);
        return response.data;
    },

    async getQuoteById(id) {
        const response = await api.get(`/gita/${id}`);
        return response.data;
    },
};

// Guidance API
export const guidanceAPI = {
    async getProfile() {
        const response = await api.get('/guidance/profile');
        return response.data;
    },

    async createOrUpdateProfile(profileData) {
        const response = await api.post('/guidance/profile', profileData);
        return response.data;
    },

    async getDailyGuidance() {
        const response = await api.get('/guidance/daily');
        return response.data;
    },

    async getHistory(page = 1, limit = 7) {
        const response = await api.get(`/guidance/history?page=${page}&limit=${limit}`);
        return response.data;
    },

    async updatePreferences(preferences) {
        const response = await api.put('/guidance/preferences', preferences);
        return response.data;
    },

    async deleteProfile() {
        const response = await api.delete('/guidance/profile');
        return response.data;
    },
};

export default api;