import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Award, TrendingUp, Calendar, Target } from 'lucide-react';
import { apiService } from '../services/api.ts';
import toast from 'react-hot-toast';
import ThinkingRadarChart from '../components/ThinkingRadar.tsx';
import GrowthChart from '../components/GrowthChart.tsx';

interface StudentDetail {
  id: number;
  username: string;
  full_name: string;
  email: string;
  total_problems_solved: number;
  total_submissions: number;
  average_score: number;
  streak_days: number;
  thinking_level: string;
  last_active: string | null;
  recent_assessments: Array<{
    id: number;
    problem_id: number;
    problem_title?: string;
    overall_score: number;
    created_at: string;
  }>;
  dimension_scores: {
    problem_abstraction: number;
    algorithm_selection: number;
    model_interpretation: number;
    ethical_reasoning: number;
  };
}

interface GrowthData {
  timestamps: string[];
  overall_scores: number[];
  dimension_scores: {
    problem_abstraction: number[];
    algorithm_selection: number[];
    model_interpretation: number[];
    ethical_reasoning: number[];
  };
}

interface RadarData {
  dimensions: string[];
  scores: number[];
}

const TeacherStudentDetail: React.FC = () => {
  const { studentId } = useParams<{ studentId: string }>();
  const navigate = useNavigate();
  const [student, setStudent] = useState<StudentDetail | null>(null);
  const [growthData, setGrowthData] = useState<GrowthData | null>(null);
  const [radarData, setRadarData] = useState<RadarData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (studentId) {
      fetchStudentData(parseInt(studentId));
    }
  }, [studentId]);

  const fetchStudentData = async (id: number) => {
    try {
      setLoading(true);
      const [detail, growth, radar] = await Promise.all([
        apiService.teaching.getStudentDetail(id),
        apiService.teaching.getStudentGrowth(id),
        apiService.teaching.getStudentRadar(id)
      ]);
      setStudent(detail);
      setGrowthData(growth);
      setRadarData(radar);
    } catch (error: any) {
      console.error('获取学生数据失败:', error);
      toast.error('获取学生数据失败: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">未找到学生信息</p>
      </div>
    );
  }

  const levelColors: Record<string, string> = {
    beginner: 'bg-gray-500',
    intermediate: 'bg-blue-500',
    advanced: 'bg-purple-500',
    expert: 'bg-yellow-500'
  };

  const levelNames: Record<string, string> = {
    beginner: '初级',
    intermediate: '中级',
    advanced: '高级',
    expert: '专家'
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* 返回按钮 */}
      <button
        onClick={() => navigate('/dashboard')}
        className="mb-6 flex items-center text-gray-600 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="w-5 h-5 mr-2" />
        返回教师面板
      </button>

      {/* 学生基本信息 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-sm p-6 mb-6"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{student.full_name || student.username}</h1>
            <p className="text-gray-500 mt-1">@{student.username} • {student.email}</p>
          </div>
          <div className={`px-4 py-2 rounded-full ${levelColors[student.thinking_level]} text-white font-medium`}>
            {levelNames[student.thinking_level] || '初级'}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="flex items-center p-4 bg-blue-50 rounded-lg">
            <Target className="w-8 h-8 text-blue-600 mr-3" />
            <div>
              <p className="text-sm text-gray-600">已完成题目</p>
              <p className="text-2xl font-bold text-gray-900">{student.total_problems_solved}</p>
            </div>
          </div>

          <div className="flex items-center p-4 bg-green-50 rounded-lg">
            <TrendingUp className="w-8 h-8 text-green-600 mr-3" />
            <div>
              <p className="text-sm text-gray-600">总提交数</p>
              <p className="text-2xl font-bold text-gray-900">{student.total_submissions}</p>
            </div>
          </div>

          <div className="flex items-center p-4 bg-purple-50 rounded-lg">
            <Award className="w-8 h-8 text-purple-600 mr-3" />
            <div>
              <p className="text-sm text-gray-600">平均分数</p>
              <p className="text-2xl font-bold text-gray-900">{student.average_score.toFixed(1)}</p>
            </div>
          </div>

          <div className="flex items-center p-4 bg-orange-50 rounded-lg">
            <Calendar className="w-8 h-8 text-orange-600 mr-3" />
            <div>
              <p className="text-sm text-gray-600">连续学习</p>
              <p className="text-2xl font-bold text-gray-900">{student.streak_days}天</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 思维能力雷达图 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-xl shadow-sm p-6 mb-6"
      >
        <h2 className="text-xl font-bold text-gray-900 mb-4">思维能力雷达图</h2>
        {radarData && radarData.scores && radarData.scores.length > 0 ? (
          <ThinkingRadarChart 
            data={{
              problemAbstraction: radarData.scores[0] || 0,
              algorithmSelection: radarData.scores[1] || 0,
              modelInterpretation: radarData.scores[2] || 0,
              ethicalReasoning: radarData.scores[3] || 0
            }} 
            height={400} 
          />
        ) : (
          <div className="text-center py-12 text-gray-500">暂无数据</div>
        )}
      </motion.div>

      {/* 学习成长曲线 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-xl shadow-sm p-6 mb-6"
      >
        <h2 className="text-xl font-bold text-gray-900 mb-4">学习成长曲线</h2>
        {growthData && growthData.timestamps && growthData.timestamps.length > 0 ? (
          <GrowthChart 
            data={growthData.timestamps.map((timestamp, index) => ({
              timestamp,
              problemAbstraction: growthData.dimension_scores.problem_abstraction[index] || 0,
              algorithmSelection: growthData.dimension_scores.algorithm_selection[index] || 0,
              modelInterpretation: growthData.dimension_scores.model_interpretation[index] || 0,
              ethicalReasoning: growthData.dimension_scores.ethical_reasoning[index] || 0,
              overallScore: growthData.overall_scores[index] || 0
            }))}
          />
        ) : (
          <div className="text-center py-12 text-gray-500">暂无数据</div>
        )}
      </motion.div>

      {/* 思维能力详细分析 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-xl shadow-sm p-6 mb-6"
      >
        <h2 className="text-xl font-bold text-gray-900 mb-4">思维能力详细分析</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">问题抽象</h3>
            <p className="text-3xl font-bold text-blue-600">{student.dimension_scores.problem_abstraction.toFixed(1)}</p>
            <p className="text-sm text-gray-600 mt-1">将复杂问题分解为可处理子问题的能力</p>
          </div>

          <div className="p-4 bg-green-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">算法选择</h3>
            <p className="text-3xl font-bold text-green-600">{student.dimension_scores.algorithm_selection.toFixed(1)}</p>
            <p className="text-sm text-gray-600 mt-1">选择合适算法解决问题的能力</p>
          </div>

          <div className="p-4 bg-purple-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">模型解释</h3>
            <p className="text-3xl font-bold text-purple-600">{student.dimension_scores.model_interpretation.toFixed(1)}</p>
            <p className="text-sm text-gray-600 mt-1">理解和解释代码模型的能力</p>
          </div>

          <div className="p-4 bg-orange-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">伦理思辨</h3>
            <p className="text-3xl font-bold text-orange-600">{student.dimension_scores.ethical_reasoning.toFixed(1)}</p>
            <p className="text-sm text-gray-600 mt-1">考虑代码伦理和社会影响的能力</p>
          </div>
        </div>
      </motion.div>

      {/* 学习记录 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-xl shadow-sm p-6"
      >
        <h2 className="text-xl font-bold text-gray-900 mb-4">最近练习记录</h2>
        <div className="space-y-3">
          {student.recent_assessments.length > 0 ? (
            student.recent_assessments.map((assessment, index) => (
              <div key={assessment.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-semibold mr-3">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{assessment.problem_title || `题目 #${assessment.problem_id}`}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(assessment.created_at).toLocaleString('zh-CN')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-indigo-600">{assessment.overall_score.toFixed(1)}</p>
                  <p className="text-sm text-gray-500">总分</p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">暂无练习记录</div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default TeacherStudentDetail;

