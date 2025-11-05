import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Award, Target, Calendar } from 'lucide-react';
import GrowthChart from '../components/GrowthChart.tsx';
import ThinkingRadarChart from '../components/ThinkingRadar.tsx';
import { apiService } from '../services/api.ts';
import toast from 'react-hot-toast';

interface GrowthDataPoint {
  timestamp: string;
  problemAbstraction: number;
  algorithmSelection: number;
  modelInterpretation: number;
  ethicalReasoning: number;
  overallScore: number;
}

interface RadarDimension {
  name: string;
  score: number;
  maxScore: number;
  level: string;
  feedback: string;
  suggestions: string[];
}

interface Summary {
  totalAssessments: number;
  averageScore: number;
  trend: string;
  latestScore?: number;
}

const StudentProgress: React.FC = () => {
  const [growthData, setGrowthData] = useState<GrowthDataPoint[]>([]);
  const [radarData, setRadarData] = useState<RadarDimension[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProgressData();
  }, []);

  const fetchProgressData = async () => {
    try {
      setLoading(true);
      
      // 获取成长数据
      const growthResponse = await apiService.analytics.getGrowth();
      setGrowthData(growthResponse.data || []);
      setSummary(growthResponse.summary || null);

      // 获取雷达图数据
      const radarResponse = await apiService.analytics.getRadar();
      setRadarData(radarResponse.dimensions || []);
    } catch (error: any) {
      toast.error('获取学习数据失败：' + (error.message || '未知错误'));
      console.error('Error fetching progress data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTrendText = (trend: string) => {
    switch (trend) {
      case 'improving':
        return { text: '持续进步', color: 'text-green-400', icon: '📈' };
      case 'declining':
        return { text: '需要努力', color: 'text-red-400', icon: '📉' };
      case 'stable':
        return { text: '保持稳定', color: 'text-yellow-400', icon: '➡️' };
      default:
        return { text: '数据不足', color: 'text-slate-400', icon: '❓' };
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto mb-4"></div>
          <p className="text-slate-400">加载学习数据中...</p>
        </div>
      </div>
    );
  }

  const trendInfo = summary ? getTrendText(summary.trend) : null;

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">学习进度</h1>
          <p className="text-slate-400">追踪你的思维能力成长轨迹</p>
        </div>
      </div>

      {/* 统计卡片 */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-teal-500/20 to-teal-600/20 backdrop-blur-sm rounded-xl p-6 border border-teal-500/30"
          >
            <div className="flex items-center justify-between mb-2">
              <Calendar className="w-8 h-8 text-teal-400" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">
              {summary.totalAssessments}
            </div>
            <div className="text-teal-300 text-sm">完成评估次数</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 backdrop-blur-sm rounded-xl p-6 border border-blue-500/30"
          >
            <div className="flex items-center justify-between mb-2">
              <Target className="w-8 h-8 text-blue-400" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">
              {summary.averageScore.toFixed(1)}
            </div>
            <div className="text-blue-300 text-sm">平均思维分数</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 backdrop-blur-sm rounded-xl p-6 border border-purple-500/30"
          >
            <div className="flex items-center justify-between mb-2">
              <Award className="w-8 h-8 text-purple-400" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">
              {summary.latestScore?.toFixed(1) || '0.0'}
            </div>
            <div className="text-purple-300 text-sm">最近得分</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-pink-500/20 to-pink-600/20 backdrop-blur-sm rounded-xl p-6 border border-pink-500/30"
          >
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="w-8 h-8 text-pink-400" />
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {trendInfo?.icon} {trendInfo?.text}
            </div>
            <div className={`${trendInfo?.color} text-sm font-medium`}>成长趋势</div>
          </motion.div>
        </div>
      )}

      {/* 学习成长曲线 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">学习成长曲线</h2>
            <p className="text-slate-400 text-sm">追踪各维度思维能力的发展趋势</p>
          </div>
        </div>
        {growthData.length > 0 ? (
          <GrowthChart data={growthData} />
        ) : (
          <div className="text-center py-12">
            <TrendingUp className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg mb-2">暂无成长数据</p>
            <p className="text-slate-500 text-sm">完成题目评估后，这里将显示你的成长曲线</p>
          </div>
        )}
      </motion.div>

      {/* 思维能力雷达图 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">思维能力雷达图</h2>
            <p className="text-slate-400 text-sm">可视化展示你的编程思维能力画像</p>
          </div>
        </div>
        {radarData.length > 0 ? (
          <>
            <ThinkingRadarChart data={radarData} />
            
            {/* 能力详细分析 */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              {radarData.map((dimension, index) => (
                <motion.div
                  key={dimension.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  className="bg-slate-700/30 rounded-lg p-4 border border-slate-600"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-white font-semibold">{dimension.name}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      dimension.level === 'advanced' ? 'bg-green-500/20 text-green-400' :
                      dimension.level === 'intermediate' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-slate-500/20 text-slate-400'
                    }`}>
                      {dimension.level === 'advanced' ? '高级' :
                       dimension.level === 'intermediate' ? '中级' : '初级'}
                    </span>
                  </div>
                  <div className="mb-3">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-slate-400">当前得分</span>
                      <span className="text-white font-bold">{dimension.score} / {dimension.maxScore}</span>
                    </div>
                    <div className="w-full bg-slate-600 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-teal-400 to-blue-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${(dimension.score / dimension.maxScore) * 100}%` }}
                      />
                    </div>
                  </div>
                  <p className="text-slate-400 text-sm mb-2">{dimension.feedback}</p>
                  {dimension.suggestions.length > 0 && (
                    <div className="mt-2">
                      <p className="text-xs text-slate-500 mb-1">改进建议：</p>
                      <ul className="space-y-1">
                        {dimension.suggestions.slice(0, 2).map((suggestion, idx) => (
                          <li key={idx} className="text-xs text-teal-400 flex items-start">
                            <span className="mr-1">•</span>
                            <span>{suggestion}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <Target className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg mb-2">暂无思维评估数据</p>
            <p className="text-slate-500 text-sm">完成题目并提交评估后，这里将显示你的能力雷达图</p>
          </div>
        )}
      </motion.div>

      {/* 提示信息 */}
      {(!growthData.length || !radarData.length) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-6"
        >
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-blue-400" />
              </div>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-2">💡 开始你的学习之旅</h3>
              <p className="text-slate-300 text-sm mb-3">
                完成编程题目并提交评估后，系统将为你生成个性化的思维能力分析报告。
              </p>
              <ul className="space-y-2 text-sm text-slate-400">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-teal-400 rounded-full"></span>
                  选择感兴趣的编程题目
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-teal-400 rounded-full"></span>
                  编写并运行你的代码
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-teal-400 rounded-full"></span>
                  点击"提交评估"获取AI智能反馈
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-teal-400 rounded-full"></span>
                  在这里查看你的成长轨迹
                </li>
              </ul>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default StudentProgress;

