import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Menu, 
  X, 
  User, 
  LogOut, 
  Home, 
  Code, 
  BarChart3, 
  Settings,
  BookOpen,
  Trophy,
  Users
} from 'lucide-react';
import { useAuthStore } from '../stores/authStore.ts';
import toast from 'react-hot-toast';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    toast.success('已成功退出登录');
    navigate('/login');
  };

  const getNavigationItems = () => {
    const baseItems = [
      { name: '主页', href: '/dashboard', icon: Home },
      { name: '编程练习', href: '/problems', icon: Code },
      { name: '学习进度', href: '/progress', icon: Trophy },
    ];

    if (user?.role === 'teacher' || user?.role === 'admin') {
      return [
        { name: '主页', href: '/teacher', icon: Home },
        { name: '教学管理', href: '/teacher', icon: Users },
        { name: '数据分析', href: '/analytics', icon: BarChart3 },
        { name: '学生对比', href: '/comparison', icon: Users },
        { name: '题库管理', href: '/problems/manage', icon: BookOpen },
      ];
    }

    return baseItems;
  };

  const navigationItems = getNavigationItems();

  // 侧边栏内容组件
  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* 侧边栏头部 */}
      <div className="flex items-center justify-between p-6 border-b border-slate-700">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-teal-400 to-blue-500 rounded-lg flex items-center justify-center">
            <Code className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg">思维测试</h1>
            <p className="text-slate-400 text-sm">Python编程</p>
          </div>
        </div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-slate-400 hover:text-white"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* 用户信息 */}
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
            <User className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-white font-medium">{user?.username}</h3>
            <p className="text-slate-400 text-sm capitalize">{user?.role}</p>
          </div>
        </div>
      </div>

      {/* 导航菜单 */}
      <nav className="flex-1 px-4 py-6 overflow-y-auto">
        <ul className="space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href || 
                            (item.href !== '/dashboard' && location.pathname.startsWith(item.href));
            
            return (
              <li key={item.name}>
                <Link
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-teal-500 text-white shadow-lg'
                      : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* 底部菜单 */}
      <div className="p-4 border-t border-slate-700">
        <button
          onClick={handleLogout}
          className="flex items-center space-x-3 px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-700 hover:text-white w-full transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">退出登录</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-purple-900 flex">
      {/* 桌面端侧边栏 - 始终显示 */}
      <div className="hidden lg:block lg:w-64 bg-slate-800 shadow-xl">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </div>

      {/* 移动端侧边栏 - 可切换 */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            {/* 遮罩层 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            />
            {/* 侧边栏 */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 z-50 w-64 bg-slate-800 shadow-xl lg:hidden"
            >
              <SidebarContent />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 主内容区域 */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* 顶部导航栏 */}
        <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden text-slate-400 hover:text-white"
              >
                <Menu className="w-6 h-6" />
              </button>
              <div className="hidden lg:block">
                <h2 className="text-white text-xl font-bold">
                  {navigationItems.find(item => 
                    location.pathname === item.href || 
                    (item.href !== '/dashboard' && location.pathname.startsWith(item.href))
                  )?.name || '仪表板'}
                </h2>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* 用户信息 - 桌面端显示 */}
              <div className="hidden lg:flex items-center space-x-3">
                <div className="text-right">
                  <p className="text-white text-sm font-medium">{user?.username}</p>
                  <p className="text-slate-400 text-xs capitalize">{user?.role}</p>
                </div>
              </div>
              
              {/* 退出登录按钮 - 移动端显示 */}
              <button
                onClick={handleLogout}
                className="lg:hidden text-slate-400 hover:text-white flex items-center space-x-2"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* 主内容 */}
        <main className="flex-1 p-6 overflow-y-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-7xl mx-auto"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
