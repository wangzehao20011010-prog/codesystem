import axios from 'axios';
import { useAuthStore } from '../stores/authStore.ts';

// API基础配置
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

// 创建axios实例
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 150000, // 增加到150秒，因为AI评估可能需要时间
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // 处理未授权访问
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API服务接口
export const apiService = {
  // 认证相关
  auth: {
    login: async (credentials: { username: string; password: string }) => {
      const response = await apiClient.post('/auth/login', credentials);
      return response.data;
    },
    
    register: async (userData: {
      username: string;
      email: string;
      password: string;
      role?: string;
    }) => {
      const response = await apiClient.post('/auth/register', userData);
      return response.data;
    },
    
    refreshToken: async () => {
      const response = await apiClient.post('/auth/refresh');
      return response.data;
    },
    
    logout: async () => {
      const response = await apiClient.post('/auth/logout');
      return response.data;
    },
  },

  // 用户相关
  users: {
    getProfile: async () => {
      const response = await apiClient.get('/users/profile');
      return response.data;
    },
    
    updateProfile: async (profileData: any) => {
      const response = await apiClient.put('/users/profile', profileData);
      return response.data;
    },
    
    getStudents: async () => {
      const response = await apiClient.get('/users/students');
      return response.data;
    },
  },

  // 题目相关
  problems: {
    getAll: async (params?: {
      difficulty?: string;
      thinking_focus?: string;
      page?: number;
      limit?: number;
    }) => {
      const response = await apiClient.get('/problems', { params });
      return response.data;
    },
    
    getById: async (id: string) => {
      const response = await apiClient.get(`/problems/${id}`);
      return response.data;
    },
    
    create: async (problemData: any) => {
      const response = await apiClient.post('/problems', problemData);
      return response.data;
    },
    
    update: async (id: string, problemData: any) => {
      const response = await apiClient.put(`/problems/${id}`, problemData);
      return response.data;
    },
    
    delete: async (id: string) => {
      const response = await apiClient.delete(`/problems/${id}`);
      return response.data;
    },
  },

  // 代码提交相关
  submissions: {
    submit: async (submissionData: {
      problemId: string;
      code: string;
      language: string;
    }) => {
      const response = await apiClient.post('/submissions', submissionData);
      return response.data;
    },
    
    getById: async (id: string) => {
      const response = await apiClient.get(`/submissions/${id}`);
      return response.data;
    },
    
    getUserSubmissions: async (userId: string, params?: any) => {
      const response = await apiClient.get(`/submissions/user/${userId}`, { params });
      return response.data;
    },
    
    getProblemSubmissions: async (problemId: string, params?: any) => {
      const response = await apiClient.get(`/submissions/problem/${problemId}`, { params });
      return response.data;
    },
  },

  // 思维评估相关
  assessment: {
    // 提交代码进行评估
    submitCode: async (assessmentData: {
      problem_id: number;
      code: string;
      language: string;
    }) => {
      const response = await apiClient.post('/assessment/thinking', {
        code: assessmentData.code,
        problem_id: assessmentData.problem_id,
        language: assessmentData.language
      });
      return response.data;
    },
    
    assessThinking: async (assessmentData: {
      code: string;
      problemId: string;
      userId: string;
    }) => {
      const response = await apiClient.post('/assessment/thinking', assessmentData);
      return response.data;
    },
    
    getAssessment: async (id: string) => {
      const response = await apiClient.get(`/assessment/${id}`);
      return response.data;
    },
    
    getUserAssessments: async (userId: string, params?: any) => {
      const response = await apiClient.get(`/assessment/user/${userId}`, { params });
      return response.data;
    },
    // 新增：与前端页面期望匹配的历史与进度接口
    getAssessmentHistory: async (limit: number = 10) => {
      const response = await apiClient.get('/assessment/history', { params: { limit } });
      return response.data;
    },
    getThinkingProgress: async () => {
      const response = await apiClient.get('/assessment/progress');
      return response.data;
    },
    
    generateQuestions: async (levelData: any) => {
      const response = await apiClient.post('/assessment/generate-questions', levelData);
      return response.data;
    },
  },

  // 学习进度相关
  progress: {
    getProgress: async (userId: string) => {
      const response = await apiClient.get(`/progress/${userId}`);
      return response.data;
    },
    
    updateProgress: async (userId: string, progressData: any) => {
      const response = await apiClient.put(`/progress/${userId}`, progressData);
      return response.data;
    },
    
    getLeaderboard: async (params?: any) => {
      const response = await apiClient.get('/progress/leaderboard', { params });
      return response.data;
    },
  },

  // 代码执行相关
  execution: {
    runCode: async (code: string, inputData: string = "") => {
      const response = await apiClient.post('/execute/run', {
        code,
        input_data: inputData
      });
      return response.data;
    },
    
    testCode: async (problemId: number, code: string) => {
      const response = await apiClient.post('/execute/test', {
        problem_id: problemId,
        code
      });
      return response.data;
    },
    
    checkSyntax: async (code: string) => {
      const response = await apiClient.post('/execute/syntax-check', {
        code
      });
      return response.data;
    },
  },

  // 数据分析相关
  analytics: {
    getDashboardData: async () => {
      const response = await apiClient.get('/analytics/dashboard');
      return response.data;
    },
    
    getClassAnalytics: async (classId?: string) => {
      const response = await apiClient.get('/analytics/class', {
        params: classId ? { class_id: classId } : undefined
      });
      return response.data;
    },
    
    exportData: async (format: string = 'csv') => {
      const response = await apiClient.get('/analytics/export', {
        params: { format },
        responseType: 'blob',
      });
      return response.data;
    },
    
    getGrowth: async () => {
      const response = await apiClient.get('/analytics/growth');
      return response.data;
    },
    
    getRadar: async () => {
      const response = await apiClient.get('/analytics/radar');
      return response.data;
    },
  },

  // 教学管理相关
  teaching: {
    getDashboard: async () => {
      const response = await apiClient.get('/teaching/dashboard');
      return response.data;
    },
    
    getStudents: async (params?: {page?: number, page_size?: number, search?: string}) => {
      const response = await apiClient.get('/teaching/students', { params });
      return response.data;
    },
    
    getStudentDetail: async (studentId: number) => {
      const response = await apiClient.get(`/teaching/students/${studentId}`);
      return response.data;
    },
    
    compareStudents: async (studentIds: number[]) => {
      const response = await apiClient.get('/teaching/students/compare', {
        params: { student_ids: studentIds.join(',') }
      });
      return response.data;
    },
    
    getClassAnalysis: async () => {
      const response = await apiClient.get('/teaching/class-analysis');
      return response.data;
    },
    
    getStudentGrowth: async (studentId: number) => {
      const response = await apiClient.get(`/teaching/students/${studentId}/growth`);
      return response.data;
    },
    
    getStudentRadar: async (studentId: number) => {
      const response = await apiClient.get(`/teaching/students/${studentId}/radar`);
      return response.data;
    },
  },
};

// 导出别名，方便导入
export const api = apiService;

export default apiClient;