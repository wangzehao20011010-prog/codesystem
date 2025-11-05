import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import { motion } from 'framer-motion';

// 页面组件
import StudentDashboard from './pages/StudentDashboard.tsx';
import TeacherDashboard from './pages/TeacherDashboard.tsx';
import TeacherStudentDetail from './pages/TeacherStudentDetail.tsx';
import ProblemSolver from './pages/ProblemSolver.tsx';
import ProblemList from './pages/ProblemList.tsx';
import StudentProgress from './pages/StudentProgress.tsx';
import Analytics from './pages/Analytics.tsx';
import ClassAnalytics from './pages/ClassAnalytics.tsx';
import ProblemManagement from './pages/ProblemManagement.tsx';
import StudentComparison from './pages/StudentComparison.tsx';
import Login from './pages/Login.tsx';
import Register from './pages/Register.tsx';

// 布局组件
import Layout from './components/Layout.tsx';
import ProtectedRoute from './components/ProtectedRoute.tsx';

// 状态管理
import { useAuthStore } from './stores/authStore.ts';

// 样式
import './App.css';

// 创建QueryClient实例
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5分钟
    },
  },
});

function App() {
  const { user, isAuthenticated } = useAuthStore();

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="App">
          <Routes>
            {/* 公共路由 */}
            <Route path="/login" element={
              isAuthenticated ? 
                <Navigate to={user?.role === 'teacher' ? "/teacher" : "/dashboard"} replace /> : 
                <Login />
            } />
            <Route path="/register" element={
              isAuthenticated ? 
                <Navigate to={user?.role === 'teacher' ? "/teacher" : "/dashboard"} replace /> : 
                <Register />
            } />
            
            {/* 受保护的路由 */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Layout>
                  <StudentDashboard />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/problems" element={
              <ProtectedRoute>
                <Layout>
                  <ProblemList />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/problem/:id" element={
              <ProtectedRoute>
                <Layout>
                  <ProblemSolver />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/progress" element={
              <ProtectedRoute>
                <Layout>
                  <StudentProgress />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/teacher" element={
              <ProtectedRoute allowedRoles={['teacher', 'admin']}>
                <Layout>
                  <TeacherDashboard />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/analytics" element={
              <ProtectedRoute allowedRoles={['teacher', 'admin']}>
                <Layout>
                  <ClassAnalytics />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/problems/manage" element={
              <ProtectedRoute allowedRoles={['teacher', 'admin']}>
                <Layout>
                  <ProblemManagement />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/comparison" element={
              <ProtectedRoute allowedRoles={['teacher', 'admin']}>
                <Layout>
                  <StudentComparison />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/teacher/student/:studentId" element={
              <ProtectedRoute allowedRoles={['teacher', 'admin']}>
                <Layout>
                  <TeacherStudentDetail />
                </Layout>
              </ProtectedRoute>
            } />
            
            {/* 默认路由 */}
            <Route path="/" element={
              <Navigate to={isAuthenticated ? 
                (user?.role === 'teacher' ? "/teacher" : "/dashboard") : 
                "/login"
              } replace />
            } />
            
            {/* 404路由 */}
            <Route path="*" element={
              <motion.div 
                className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-purple-900"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <div className="text-center">
                  <h1 className="text-6xl font-bold text-white mb-4">404</h1>
                  <p className="text-xl text-gray-300 mb-8">页面未找到</p>
                  <a 
                    href="/dashboard" 
                    className="px-6 py-3 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors"
                  >
                    返回主页
                  </a>
                </div>
              </motion.div>
            } />
          </Routes>
          
          {/* 通知组件 */}
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#1e293b',
                color: '#fff',
                borderRadius: '8px',
              },
              success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;