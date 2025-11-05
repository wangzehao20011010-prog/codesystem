import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, TrendingUp, Award, Search, X, Plus, AlertCircle } from 'lucide-react';
import { apiService } from '../services/api.ts';
import { useAuthStore } from '../stores/authStore.ts';
import toast from 'react-hot-toast';

interface Student {
  id: number;
  username: string;
  full_name: string;
  average_score: number;
  problems_solved: number;
  thinking_level: string;
  dimensions: {
    problem_abstraction: number;
    algorithm_selection: number;
    model_interpretation: number;
    ethical_reasoning: number;
  };
}

interface ComparisonData {
  students: Student[];
  count: number;
}

const StudentComparison: React.FC = () => {
  const [allStudents, setAllStudents] = useState<any[]>([]);
  const [selectedStudents, setSelectedStudents] = useState<number[]>([]);
  const [comparisonData, setComparisonData] = useState<ComparisonData | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useAuthStore();

  useEffect(() => {
    console.log('当前用户:', user);
    console.log('用户角色:', user?.role);
    
    if (user?.role !== 'teacher' && user?.role !== 'admin') {
      toast.error('只有教师才能访问学生对比功能');
      return;
    }
    
    fetchAllStudents();
  }, [user]);

  const fetchAllStudents = async () => {
    try {
      console.log('正在获取学生列表...');
      const response = await apiService.teaching.getStudents({ page_size: 100 });
      console.log('获取到的学生数据:', response);
      console.log('响应类型:', typeof response, '是数组:', Array.isArray(response));
      
      // API可能直接返回数组，也可能返回 {students: [...]}
      const students = Array.isArray(response) ? response : (response.students || []);
      console.log('处理后的学生列表:', students, '数量:', students.length);
      
      setAllStudents(students);
      if (students.length === 0) {
        toast('暂无学生数据，请先创建学生账号');
      } else {
        toast.success(`成功加载 ${students.length} 名学生`);
      }
    } catch (error: any) {
      console.error('获取学生列表失败 - 完整错误:', error);
      console.error('错误响应:', error.response);
      
      let errorMessage = '获取学生列表失败';
      if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
    }
  };

  const handleCompare = async () => {
    if (selectedStudents.length < 2) {
      toast.error('请至少选择2名学生进行对比');
      return;
    }

    if (selectedStudents.length > 5) {
      toast.error('最多只能对比5名学生');
      return;
    }

    try {
      setLoading(true);
      console.log('正在对比学生:', selectedStudents);
      const result = await apiService.teaching.compareStudents(selectedStudents);
      console.log('对比结果:', result);
      setComparisonData(result);
      toast.success(`成功对比 ${result.count} 名学生`);
    } catch (error: any) {
      console.error('对比失败 - 完整错误:', error);
      console.error('错误响应:', error.response);
      console.error('错误数据:', error.response?.data);
      
      let errorMessage = '对比失败';
      
      // 处理 FastAPI 验证错误 (422)
      if (error.response?.status === 422) {
        const details = error.response?.data?.detail;
        if (Array.isArray(details) && details.length > 0) {
          // FastAPI 验证错误格式
          errorMessage = `参数错误: ${details.map(d => d.msg || JSON.stringify(d)).join(', ')}`;
        } else if (typeof details === 'string') {
          errorMessage = details;
        } else {
          errorMessage = '请求参数格式错误';
        }
      } else if (error.response?.data?.detail) {
        // 其他错误
        if (typeof error.response.data.detail === 'string') {
          errorMessage = error.response.data.detail;
        } else {
          errorMessage = JSON.stringify(error.response.data.detail);
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const toggleStudent = (studentId: number) => {
    if (selectedStudents.includes(studentId)) {
      setSelectedStudents(selectedStudents.filter(id => id !== studentId));
    } else {
      if (selectedStudents.length >= 5) {
        toast.error('最多只能选择5名学生');
        return;
      }
      setSelectedStudents([...selectedStudents, studentId]);
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'expert': return 'bg-purple-100 text-purple-800';
      case 'advanced': return 'bg-blue-100 text-blue-800';
      case 'intermediate': return 'bg-green-100 text-green-800';
      case 'beginner': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getLevelName = (level: string) => {
    const levelMap: {[key: string]: string} = {
      'expert': '专家',
      'advanced': '高级',
      'intermediate': '中级',
      'beginner': '初级'
    };
    return levelMap[level] || level;
  };

  const filteredStudents = allStudents.filter(student =>
    (student.username || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (student.full_name || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const dimensionNames: {[key: string]: string} = {
    problem_abstraction: '问题抽象',
    algorithm_selection: '算法选择',
    model_interpretation: '模型解释',
    ethical_reasoning: '伦理推理'
  };

  // 权限检查
  if (user?.role !== 'teacher' && user?.role !== 'admin') {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
          <AlertCircle className="w-16 h-16 text-yellow-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">访问受限</h2>
          <p className="text-gray-600">只有教师和管理员才能访问学生对比功能</p>
          <p className="text-sm text-gray-500 mt-2">当前角色: {user?.role || '未知'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* 头部 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">学生群体对比</h1>
          <p className="text-gray-600">选择学生进行能力对比分析</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧：学生选择 */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800">选择学生</h2>
                <span className="text-sm text-gray-500">
                  已选 {selectedStudents.length}/5
                </span>
              </div>

              {/* 搜索框 */}
              <div className="mb-4 relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="搜索学生..."
                />
              </div>

              {/* 学生列表 */}
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredStudents.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    {searchQuery ? '未找到匹配的学生' : '暂无学生数据'}
                  </div>
                ) : (
                  filteredStudents.map((student) => (
                  <div
                    key={student.id}
                    onClick={() => toggleStudent(student.id)}
                    className={`p-3 rounded-lg cursor-pointer transition-all ${
                      selectedStudents.includes(student.id)
                        ? 'bg-blue-50 border-2 border-blue-500'
                        : 'bg-gray-50 border-2 border-transparent hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{student.full_name || student.username || '未知用户'}</p>
                        <p className="text-sm text-gray-500">@{student.username || 'unknown'}</p>
                      </div>
                      {selectedStudents.includes(student.id) && (
                        <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>
                  ))
                )}
              </div>

              {/* 对比按钮 */}
              <button
                onClick={handleCompare}
                disabled={selectedStudents.length < 2 || loading}
                className="w-full mt-4 px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
              >
                {loading ? '加载中...' : '开始对比'}
              </button>
            </div>
          </div>

          {/* 右侧：对比结果 */}
          <div className="lg:col-span-2">
            {comparisonData && comparisonData.students.length > 0 ? (
              <div className="space-y-6">
                {/* 综合对比卡片 */}
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">综合能力对比</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {comparisonData.students.map((student) => (
                      <div key={student.id} className="border rounded-lg p-4">
                        <div className="text-center mb-3">
                          <h3 className="font-semibold text-gray-800">{student.full_name || student.username || '未知用户'}</h3>
                          <p className="text-sm text-gray-500">@{student.username || 'unknown'}</p>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">平均分</span>
                            <span className="font-semibold text-blue-600">
                              {student.average_score != null ? student.average_score.toFixed(1) : '0.0'}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">完成题目</span>
                            <span className="font-semibold text-green-600">
                              {student.problems_solved || 0}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">思维等级</span>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${getLevelColor(student.thinking_level || 'beginner')}`}>
                              {getLevelName(student.thinking_level || 'beginner')}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 各维度对比 */}
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">思维维度对比</h2>
                  <div className="space-y-4">
                    {Object.keys(dimensionNames).map((dimKey) => (
                      <div key={dimKey}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700">
                            {dimensionNames[dimKey]}
                          </span>
                        </div>
                        <div className="space-y-2">
                          {comparisonData.students.map((student) => {
                            const score = student.dimensions?.[dimKey as keyof typeof student.dimensions] || 0;
                            const percentage = Math.min((score / 100) * 100, 100);
                            return (
                              <div key={student.id} className="flex items-center gap-3">
                                <span className="text-sm text-gray-600 w-24 truncate">
                                  {student.full_name || student.username}
                                </span>
                                <div className="flex-1 bg-gray-200 rounded-full h-6 relative">
                                  <div
                                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-6 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                                    style={{ width: `${percentage}%` }}
                                  >
                                    <span className="text-xs font-medium text-white">
                                      {typeof score === 'number' ? score.toFixed(1) : '0.0'}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 雷达图对比 (简化版) */}
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">能力分布</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {comparisonData.students.map((student) => (
                      <div key={student.id} className="border rounded-lg p-4">
                        <h3 className="font-semibold text-gray-800 mb-3 text-center">
                          {student.full_name || student.username || '未知用户'}
                        </h3>
                        <div className="space-y-2">
                          {student.dimensions && Object.entries(student.dimensions).map(([key, value]) => {
                            const numValue = typeof value === 'number' ? value : 0;
                            return (
                              <div key={key} className="flex items-center gap-2">
                                <div className="w-20 text-xs text-gray-600 truncate">
                                  {dimensionNames[key] || key}
                                </div>
                                <div className="flex-1 bg-gray-200 rounded-full h-4">
                                  <div
                                    className="bg-blue-500 h-4 rounded-full"
                                    style={{ width: `${Math.min(numValue, 100)}%` }}
                                  />
                                </div>
                                <div className="w-10 text-xs text-gray-700 text-right">
                                  {numValue.toFixed(0)}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-lg p-12 text-center">
                <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-800 mb-2">
                  开始对比学生
                </h3>
                <p className="text-gray-600">
                  从左侧选择2-5名学生，点击"开始对比"查看详细对比结果
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default StudentComparison;



