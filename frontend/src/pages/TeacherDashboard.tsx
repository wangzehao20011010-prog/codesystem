import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, TrendingUp, Award, BookOpen, Eye } from 'lucide-react';
import { apiService } from '../services/api.ts';
import toast from 'react-hot-toast';

interface StudentInfo {
  id: number;
  username: string;
  full_name: string;
  email: string;
  total_problems_solved: number;
  average_thinking_score: number;
  last_submission_time: string;
}

interface DashboardStats {
  total_students: number;
  active_students_today: number;
  total_submissions_today: number;
  average_class_score: number;
}

const TeacherDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    total_students: 0,
    active_students_today: 0,
    total_submissions_today: 0,
    average_class_score: 0
  });
  const [students, setStudents] = useState<StudentInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await apiService.teaching.getDashboard();
      
      // 映射后端数据结构到前端
      if (response.overview) {
        setStats({
          total_students: response.overview.total_students || 0,
          active_students_today: response.overview.active_students || 0,
          total_submissions_today: response.overview.total_assessments || 0,
          average_class_score: response.overview.average_score || 0
        });
      }
      
      // 使用 top_performers 作为学生列表，并映射字段名
      const topStudents = (response.overview?.top_performers || []).map((student: any) => ({
        id: student.id,
        username: student.username,
        full_name: student.full_name || student.username,
        email: student.email || '',
        total_problems_solved: student.problems_solved || 0,
        average_thinking_score: student.average_score || 0,
        last_submission_time: student.last_active || ''
      }));
      setStudents(topStudents);
    } catch (error: any) {
      console.error('获取教师数据失败:', error);
      toast.error('获取数据失败: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: '学生总数',
      value: stats.total_students,
      icon: Users,
      color: 'bg-blue-500',
      trend: '+5%'
    },
    {
      title: '今日活跃',
      value: stats.active_students_today,
      icon: TrendingUp,
      color: 'bg-green-500',
      trend: '+12%'
    },
    {
      title: '今日提交',
      value: stats.total_submissions_today,
      icon: BookOpen,
      color: 'bg-purple-500',
      trend: '+8%'
    },
    {
      title: '平均分数',
      value: stats.average_class_score.toFixed(1),
      icon: Award,
      color: 'bg-orange-500',
      trend: '+3%'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">加载中...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold mb-8 text-gray-800">教师管理后台</h1>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((card, index) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white rounded-lg shadow-lg p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm mb-1">{card.title}</p>
                  <p className="text-3xl font-bold text-gray-800">{card.value}</p>
                  <p className="text-green-500 text-sm mt-2">{card.trend}</p>
                </div>
                <div className={`${card.color} p-3 rounded-lg`}>
                  <card.icon className="w-8 h-8 text-white" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* 优秀学生排行 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-white rounded-lg shadow-lg p-6"
        >
          <h2 className="text-xl font-bold mb-4 text-gray-800">优秀学生排行</h2>
          {students.length === 0 ? (
            <p className="text-gray-500 text-center py-8">暂无数据</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">排名</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">学生</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">邮箱</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">完成题目</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">平均分</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {students.map((student, index) => (
                    <tr key={student.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate(`/teacher/student/${student.id}`)}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${
                          index === 0 ? 'bg-yellow-100 text-yellow-800' :
                          index === 1 ? 'bg-gray-100 text-gray-800' :
                          index === 2 ? 'bg-orange-100 text-orange-800' :
                          'bg-gray-50 text-gray-600'
                        }`}>
                          {index + 1}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{student.full_name}</div>
                        <div className="text-sm text-gray-500">@{student.username}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {student.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {student.total_problems_solved}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {student.average_thinking_score.toFixed(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/teacher/student/${student.id}`);
                          }}
                          className="inline-flex items-center px-3 py-1.5 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          查看详情
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
};

export default TeacherDashboard;
