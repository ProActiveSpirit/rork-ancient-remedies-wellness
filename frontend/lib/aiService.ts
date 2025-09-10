import { supabase } from './supabase';
import axios from 'axios';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.105.14:3001';

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to add auth token
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const session = await supabase.auth.getSession();
      if (session.data.session?.access_token) {
        config.headers.Authorization = `Bearer ${session.data.session.access_token}`;
      }
    } catch (error) {
      console.error('Error getting auth token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for better error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Client Error Details:', {
      message: error.message,
      code: error.code,
      config: {
        url: error.config?.url,
        method: error.config?.method,
        baseURL: error.config?.baseURL,
        timeout: error.config?.timeout
      }
    });
    
    if (error.response) {
      // Server responded with error status
      console.error('API Error:', error.response.status, error.response.data);
    } else if (error.request) {
      // Request was made but no response received
      console.error('Network Error - No response received:', {
        readyState: error.request.readyState,
        status: error.request.status,
        responseText: error.request.responseText
      });
    } else {
      // Something else happened
      console.error('Request Error:', error.message);
    }
    return Promise.reject(error);
  }
);

class AIService {
  async chat(message: string, context: any = {}, model: string = 'claude-3-5-sonnet-20241022') {
    try {
      const response = await apiClient.post('/api/ai/chat', {
        message,
        context,
        model
      });
      console.log("response", response.data);
      return response.data;
    } catch (error) {
      console.error('Error in AI chat:', error);
      throw error;
    }
  }

  async getConversations() {
    try {
      const response = await apiClient.get('/api/ai/conversations');
      return response.data;
    } catch (error) {
      console.error('Error fetching conversations:', error);
      throw error;
    }
  }

  async createConversation(title: string) {
    try {
      const response = await apiClient.post('/api/ai/conversations', { title });
      return response.data;
    } catch (error) {
      console.error('Error creating conversation:', error);
      throw error;
    }
  }

  async deleteConversation(conversationId: string) {
    try {
      const response = await apiClient.delete(`/api/ai/conversations/${conversationId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting conversation:', error);
      throw error;
    }
  }

  async testAuth() {
    try {
      const response = await apiClient.get('/api/ai/test');
      return response.data;
    } catch (error) {
      console.error('Error testing auth:', error);
      throw error;
    }
  }

  async testConnection() {
    try {
      console.log('Testing connection to:', API_BASE_URL);
      const response = await apiClient.get('/health');
      console.log('Connection successful:', response.data);
      return response.data;
    } catch (error) {
      console.error('Connection test failed:', error);
      throw error;
    }
  }
}

export const aiService = new AIService(); 