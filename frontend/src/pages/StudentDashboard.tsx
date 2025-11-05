import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  Code, 
  TrendingUp, 
  Award, 
  Target, 
  BookOpen, 
  Users,
  Zap,
  Brain,
  BarChart3
} from 'lucide-react';

// 组件导入
import ThinkingRadarChart from '../components/ThinkingRadar.tsx';
import GrowthChart from '../components/GrowthChart.tsx';

// 服务导入
import { apiService } from '../services/api.ts';

// 状态管理导入
import { useThinkingStore } from '../stores/thinkingStore.ts';

// 类型定义
interface ThinkingProgressData {
  overallThinkingScore: number;
  thinkingLevel: string;
  dimensionProgress: {
    [key: string]: {
      level: number;
      score: number;
      history: { score: number; timestamp: string }[];
    };
  };
  totalAssessments: number;
  improvementRate: number;
  recommendedFocusAreas: string[];
}

interface DashboardData {
  userStats: {
    totalProblems: number;
    solvedProblems: number;
    averageScore: number;
    streakDays: number;
    thinkingLevel: string;
  };
  recentAssessments: Array<{
    id: string;
    problemTitle: string;
    overallScore: number;
    timestamp: string;
    dimensions: Array<{
      dimension: string;
      score: number;
      feedback: string;
      maxScore: number;
      suggestions?: string[];
    }>;
  }>;
  thinkingProgress: ThinkingProgressData;
  recommendedProblems: Array<{
    id: string;
    title: string;
    difficulty: string;
    thinkingFocus: string;
    estimatedTime: number;
  }>;
}

const StudentDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'progress' | 'practice'>('overview');
  const { setLearningProgress } = useThinkingStore();

  // 获取仪表板数据
  const { data: dashboardData, isLoading, error } = useQuery(
    'dashboardData',
    async () => {
      const [stats, assessmentsRaw, progressRaw] = await Promise.all([
        apiService.analytics.getDashboardData(),
        apiService.assessment.getAssessmentHistory(5),
        apiService.assessment.getThinkingProgress()
      ]);

      // 映射评估记录的字段名
      const assessments = (assessmentsRaw || []).map((a: any) => ({
        id: a.id,
        problemTitle: a.problem_title || a.problemTitle || '未知题目',
        overallScore: a.overall_score || a.overallScore || 0,
        timestamp: a.timestamp || a.created_at || new Date().toISOString(),
        dimensions: a.dimensions || []
      }));

      // 将后端的 snake_case 映射为前端期望的 camelCase，并构造图表所需数据
      const progress: ThinkingProgressData = {
        overallThinkingScore: progressRaw.overall_thinking_score ?? 0,
        thinkingLevel: progressRaw.thinking_level ?? 'beginner',
        dimensionProgress: {
          problem_abstraction: {
            level: progressRaw.dimension_progress?.problem_abstraction?.level ?? 1,
            score: progressRaw.dimension_progress?.problem_abstraction?.score ?? 0,
            history: progressRaw.dimension_progress?.problem_abstraction?.history ?? [],
          },
          algorithm_selection: {
            level: progressRaw.dimension_progress?.algorithm_selection?.level ?? 1,
            score: progressRaw.dimension_progress?.algorithm_selection?.score ?? 0,
            history: progressRaw.dimension_progress?.algorithm_selection?.history ?? [],
          },
          model_interpretation: {
            level: progressRaw.dimension_progress?.model_interpretation?.level ?? 1,
            score: progressRaw.dimension_progress?.model_interpretation?.score ?? 0,
            history: progressRaw.dimension_progress?.model_interpretation?.history ?? [],
          },
          ethical_reasoning: {
            level: progressRaw.dimension_progress?.ethical_reasoning?.level ?? 1,
            score: progressRaw.dimension_progress?.ethical_reasoning?.score ?? 0,
            history: progressRaw.dimension_progress?.ethical_reasoning?.history ?? [],
          },
        },
        totalAssessments: progressRaw.total_assessments ?? 0,
        improvementRate: progressRaw.improvement_rate ?? 0,
        recommendedFocusAreas: progressRaw.recommended_focus_areas ?? [],
      };
      
      return {
        userStats: stats.userStats,
        recentAssessments: assessments,
        thinkingProgress: progress,
        recommendedProblems: stats.recommendedProblems || []
      } as DashboardData;
    },
    {
      staleTime: 5 * 60 * 1000, // 5分钟
      retry: 1
    }
  );

  // 更新学习进度到状态管理
  useEffect(() => {
    if (dashboardData?.thinkingProgress) {
      setLearningProgress(dashboardData.thinkingProgress as any);
    }
  }, [dashboardData, setLearningProgress]);

  // 加载动画
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600">正在加载学习数据...</p>
        </div>
      </div>
    );
  }

  // 错误处理
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">数据加载失败</div>
          <p className="text-gray-600">请刷新页面重试</p>
        </div>
      </div>
    );
  }

  const data = dashboardData as DashboardData;

  // 构造雷达图数据
  const radarDimensions = [
    {
      name: '问题抽象',
      score: Math.round(data.thinkingProgress.dimensionProgress.problem_abstraction?.score ?? 0),
      maxScore: 100,
      feedback: `等级 ${data.thinkingProgress.dimensionProgress.problem_abstraction?.level ?? 1}`,
      suggestions: []
    },
    {
      name: '算法选择',
      score: Math.round(data.thinkingProgress.dimensionProgress.algorithm_selection?.score ?? 0),
      maxScore: 100,
      feedback: `等级 ${data.thinkingProgress.dimensionProgress.algorithm_selection?.level ?? 1}`,
      suggestions: []
    },
    {
      name: '模型解释',
      score: Math.round(data.thinkingProgress.dimensionProgress.model_interpretation?.score ?? 0),
      maxScore: 100,
      feedback: `等级 ${data.thinkingProgress.dimensionProgress.model_interpretation?.level ?? 1}`,
      suggestions: []
    },
    {
      name: '伦理思辨',
      score: Math.round(data.thinkingProgress.dimensionProgress.ethical_reasoning?.score ?? 0),
      maxScore: 100,
      feedback: `等级 ${data.thinkingProgress.dimensionProgress.ethical_reasoning?.level ?? 1}`,
      suggestions: []
    }
  ];

  return (
    <div className="min-h-screen p-6">
      {/* 欢迎区域 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="bg-gradient-to-r from-teal-500 to-blue-600 rounded-2xl p-8 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">欢迎回来！</h1>
              <p className="text-teal-100 text-lg">
                今天是提升编程思维的好日子，让我们继续学习之旅。
              </p>
            </div>
            <div className="hidden lg:block">
              <Brain className="w-24 h-24 text-teal-200 opacity-50" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* 标签导航 */}
      <div className="mb-8">
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          {[
            { key: 'overview', label: '总览', icon: BarChart3 },
            { key: 'progress', label: '进度', icon: TrendingUp },
            { key: 'practice', label: '练习', icon: Target }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-md font-medium transition-all ${
                  activeTab === tab.key
                    ? 'bg-white text-teal-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 内容区域 */}
      <AnimatePresence mode="wait">
        {activeTab === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-8"
          >
            {/* 统计卡片 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="已完成题目"
                value={data.userStats?.solvedProblems ?? 0}
                total={data.userStats?.totalProblems ?? 0}
                icon={Code}
                color="blue"
              />
              <StatCard
                title="平均得分"
                value={data.userStats?.averageScore ?? 0}
                suffix="分"
                icon={Award}
                color="green"
              />
              <StatCard
                title="学习天数"
                value={data.userStats?.streakDays ?? 0}
                suffix="天"
                icon={Zap}
                color="yellow"
              />
              <StatCard
                title="思维等级"
                value={data.userStats?.thinkingLevel ?? '初级'}
                icon={Brain}
                color="purple"
              />
            </div>

            {/* 思维能力雷达图 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <ThinkingRadarChart
                data={radarDimensions}
                className="lg:col-span-2"
                height={500}
              />
            </div>

            {/* 最近评估 */}
            <RecentAssessments assessments={data.recentAssessments} />
          </motion.div>
        )}

        {activeTab === 'progress' && (
          <motion.div
            key="progress"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-8"
          >
            <ProgressOverview progress={data.thinkingProgress} />
            <GrowthTrajectory />
            <LearningAnalytics />
          </motion.div>
        )}

        {activeTab === 'practice' && (
          <motion.div
            key="practice"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-8"
          >
            <RecommendedProblems problems={data.recommendedProblems} />
            <PracticeTools />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// 统计卡片组件
interface StatCardProps {
  title: string;
  value: string | number;
  total?: number;
  suffix?: string;
  icon: React.ElementType;
  color: 'blue' | 'green' | 'yellow' | 'purple';
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  total,
  suffix = '',
  icon: Icon,
  color
}) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    purple: 'bg-purple-50 text-purple-600'
  };

  // 安全处理数值
  const displayValue = () => {
    if (typeof value === 'number') {
      return isNaN(value) ? 0 : Math.round(value);
    }
    return value || '初级';
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 card-hover">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium mb-1">{title}</p>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-gray-900">
              {displayValue()}
            </span>
            {suffix && <span className="text-gray-500">{suffix}</span>}
          </div>
          {total && (
            <div className="mt-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-teal-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((Number(value) / total) * 100, 100)}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {displayValue()} / {total}
              </p>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};

// 最近评估组件
interface RecentAssessmentsProps {
  assessments: DashboardData['recentAssessments'];
}

const RecentAssessments: React.FC<RecentAssessmentsProps> = ({ assessments }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
        <Award className="w-5 h-5 mr-2 text-teal-500" />
        最近评估
      </h2>
      
      {assessments.length === 0 ? (
        <div className="text-center py-8">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">还没有评估记录，开始你的第一次编程练习吧！</p>
        </div>
      ) : (
        <div className="space-y-4">
          {assessments.map((assessment) => (
            <div
              key={assessment.id}
              className="border-l-4 border-teal-500 pl-4 py-3 bg-gray-50 rounded-r-lg"
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-medium text-gray-900">{assessment.problemTitle}</h3>
                <span className="text-sm text-gray-500">
                  {new Date(assessment.timestamp).toLocaleDateString()}
                </span>
              </div>
              
              <div className="flex items-center space-x-4 mb-2">
                <div className="flex items-center space-x-1">
                  <span className="text-sm text-gray-600">总分:</span>
                  <span className="font-bold text-teal-600">
                    {assessment.overallScore && !isNaN(assessment.overallScore) 
                      ? Math.round(assessment.overallScore) 
                      : 0}分
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-2 text-sm">
                {assessment.dimensions && assessment.dimensions.map((dim) => (
                  <div key={dim.dimension} className="flex justify-between">
                    <span className="text-gray-600">
                      {getDimensionName(dim.dimension)}:
                    </span>
                    <span className="font-medium">
                      {dim.score && !isNaN(dim.score) ? Math.round(dim.score) : 0}分
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// 进度概览组件
interface ProgressOverviewProps {
  progress: DashboardData['thinkingProgress'];
}

const ProgressOverview: React.FC<ProgressOverviewProps> = ({ progress }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">学习进度概览</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-4">能力维度分布</h3>
          <div className="space-y-4">
            {progress.dimensionProgress && Object.entries(progress.dimensionProgress).map(([key, value]) => (
              <div key={key}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-700 font-medium">
                    {getDimensionName(key)}
                  </span>
                  <span className="text-sm text-gray-500">
                    等级 {value.level} • {Math.round(value.score)}分
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-teal-400 to-blue-500 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${(value.score / 100) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-4">学习统计</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-700">总评估次数</span>
              <span className="font-bold text-teal-600">{progress.totalAssessments}次</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-700">综合思维得分</span>
              <span className="font-bold text-teal-600">
                {Math.round(progress.overallThinkingScore)}分
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-700">当前思维等级</span>
              <span className="font-bold text-teal-600 capitalize">
                {progress.thinkingLevel}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-700">每周提升率</span>
              <span className="font-bold text-green-600">
                +{progress.improvementRate.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 成长轨迹组件
const GrowthTrajectory: React.FC = () => {
  const mockData = [
    {
      timestamp: '2024-01-01',
      problemAbstraction: 65,
      algorithmSelection: 70,
      modelInterpretation: 60,
      ethicalReasoning: 55,
      overallScore: 62.5
    },
    {
      timestamp: '2024-01-15',
      problemAbstraction: 70,
      algorithmSelection: 75,
      modelInterpretation: 68,
      ethicalReasoning: 60,
      overallScore: 68.25
    },
    {
      timestamp: '2024-02-01',
      problemAbstraction: 75,
      algorithmSelection: 80,
      modelInterpretation: 72,
      ethicalReasoning: 65,
      overallScore: 73
    },
    {
      timestamp: '2024-02-15',
      problemAbstraction: 78,
      algorithmSelection: 82,
      modelInterpretation: 75,
      ethicalReasoning: 70,
      overallScore: 76.25
    }
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">成长轨迹</h2>
      <GrowthChart data={mockData} height={400} />
    </div>
  );
};

// 学习分析组件
const LearningAnalytics: React.FC = () => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">学习分析</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg">
          <Zap className="w-12 h-12 text-blue-500 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-900 mb-2">学习效率</h3>
          <p className="text-2xl font-bold text-blue-600">85%</p>
          <p className="text-sm text-gray-600 mt-1">高于平均水平</p>
        </div>
        
        <div className="text-center p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg">
          <Target className="w-12 h-12 text-green-500 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-900 mb-2">目标完成</h3>
          <p className="text-2xl font-bold text-green-600">12/15</p>
          <p className="text-sm text-gray-600 mt-1">本月学习目标</p>
        </div>
        
        <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-violet-50 rounded-lg">
          <Users className="w-12 h-12 text-purple-500 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-900 mb-2">班级排名</h3>
          <p className="text-2xl font-bold text-purple-600">#8</p>
          <p className="text-sm text-gray-600 mt-1">共45人</p>
        </div>
      </div>
    </div>
  );
};

// 推荐题目组件
interface RecommendedProblemsProps {
  problems: DashboardData['recommendedProblems'];
}

const RecommendedProblems: React.FC<RecommendedProblemsProps> = ({ problems }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">推荐练习</h2>
      
      {problems.length === 0 ? (
        <div className="text-center py-8">
          <Target className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">暂无推荐题目，请先完成基础评估。</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {problems.map((problem) => (
            <Link
              key={problem.id}
              to={`/problem/${problem.id}`}
              className="block p-4 border border-gray-200 rounded-lg hover:border-teal-500 hover:shadow-md transition-all"
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-medium text-gray-900">{problem.title}</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  problem.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                  problem.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {problem.difficulty}
                </span>
              </div>
              
              <p className="text-sm text-gray-600 mb-3">
                主要训练: {getDimensionName(problem.thinkingFocus)}
              </p>
              
              <div className="flex justify-between items-center text-sm text-gray-500">
                <span>预计 {problem.estimatedTime} 分钟</span>
                <span className="text-teal-600 font-medium">开始练习 →</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

// 练习工具组件
const PracticeTools: React.FC = () => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">练习工具</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/problems?type=random"
          className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg hover:shadow-md transition-all text-center"
        >
          <Zap className="w-8 h-8 text-blue-600 mx-auto mb-2" />
          <h3 className="font-medium text-gray-900 mb-1">随机练习</h3>
          <p className="text-sm text-gray-600">随机生成题目进行练习</p>
        </Link>
        
        <Link
          to="/problems?type=weakness"
          className="p-4 bg-gradient-to-br from-red-50 to-red-100 rounded-lg hover:shadow-md transition-all text-center"
        >
          <Target className="w-8 h-8 text-red-600 mx-auto mb-2" />
          <h3 className="font-medium text-gray-900 mb-1">弱点训练</h3>
          <p className="text-sm text-gray-600">针对薄弱环节练习</p>
        </Link>
        
        <Link
          to="/problems?type=challenge"
          className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg hover:shadow-md transition-all text-center"
        >
          <Award className="w-8 h-8 text-purple-600 mx-auto mb-2" />
          <h3 className="font-medium text-gray-900 mb-1">挑战模式</h3>
          <p className="text-sm text-gray-600">高难度题目挑战</p>
        </Link>
      </div>
    </div>
  );
};

// 辅助函数
function getDimensionName(key: string): string {
  const names: { [key: string]: string } = {
    problem_abstraction: '问题抽象',
    algorithm_selection: '算法选择',
    model_interpretation: '模型解释',
    ethical_reasoning: '伦理思辨'
  };
  return names[key] || key;
}

export default StudentDashboard;