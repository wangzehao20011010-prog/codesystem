import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Award, Target, Brain } from 'lucide-react';
import { apiService } from '../services/api.ts';
import toast from 'react-hot-toast';
import GrowthChart from '../components/GrowthChart.tsx';
import ThinkingRadarChart from '../components/ThinkingRadar.tsx';

interface ProgressData {
  timestamp: string;
  problemAbstraction: number;
  algorithmSelection: number;
  modelInterpretation: number;
  ethicalReasoning: number;
  overallScore: number;
}

interface ThinkingDimension {
  name: string;
  score: number;
  maxScore: number;
  level: string;
  description: string;
}

const Analytics: React.FC = () => {
  const [growthData, setGrowthData] = useState<ProgressData[]>([]);
  const [radarData, setRadarData] = useState<ThinkingDimension[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      
      // 获取成长数据
      const growthResponse = await apiService.analytics.getGrowth();
      setGrowthData(growthResponse.data || []);
      
      // 获取雷达图数据
      const radarResponse = await apiService.analytics.getRadar();
      setRadarData(radarResponse.dimensions || []);
      
    } catch (error: any) {
      console.error('获取分析数据失败:', error);
      toast.error('获取数据失败: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getAverageScore = () => {
    if (growthData.length === 0) return 0;
    const sum = growthData.reduce((acc, item) => acc + (item.overallScore || 0), 0);
    return (sum / growthData.length).toFixed(1);
  };

  const getLatestScore = () => {
    if (growthData.length === 0) return 0;
    const latestScore = growthData[growthData.length - 1]?.overallScore;
    return latestScore != null ? latestScore.toFixed(1) : '0.0';
  };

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
        <h1 className="text-3xl font-bold mb-8 text-gray-800">学习数据分析</h1>

        {/* 概览卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-lg p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">总练习次数</p>
                <p className="text-3xl font-bold text-gray-800">{growthData.length}</p>
              </div>
              <div className="bg-blue-500 p-3 rounded-lg">
                <Target className="w-8 h-8 text-white" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg shadow-lg p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">平均分数</p>
                <p className="text-3xl font-bold text-gray-800">{getAverageScore()}</p>
              </div>
              <div className="bg-green-500 p-3 rounded-lg">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-lg shadow-lg p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">最新分数</p>
                <p className="text-3xl font-bold text-gray-800">{getLatestScore()}</p>
              </div>
              <div className="bg-purple-500 p-3 rounded-lg">
                <Award className="w-8 h-8 text-white" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-lg shadow-lg p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">思维维度</p>
                <p className="text-3xl font-bold text-gray-800">{radarData.length}</p>
              </div>
              <div className="bg-orange-500 p-3 rounded-lg">
                <Brain className="w-8 h-8 text-white" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* 学习成长曲线图 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-8"
        >
          <GrowthChart data={growthData} />
        </motion.div>

        {/* 学习成长记录表格 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-lg shadow-lg p-6 mb-8"
        >
          <h2 className="text-xl font-bold mb-4 text-gray-800">学习成长记录</h2>
          {growthData.length === 0 ? (
            <p className="text-gray-500 text-center py-8">暂无学习记录</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">时间</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">总分</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">问题抽象</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">算法选择</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">模型理解</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">伦理推理</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {growthData.slice(-10).reverse().map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(item.timestamp).toLocaleString('zh-CN')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {item.overallScore != null ? item.overallScore.toFixed(1) : '0.0'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.problemAbstraction != null ? item.problemAbstraction.toFixed(1) : '0.0'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.algorithmSelection != null ? item.algorithmSelection.toFixed(1) : '0.0'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.modelInterpretation != null ? item.modelInterpretation.toFixed(1) : '0.0'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.ethicalReasoning != null ? item.ethicalReasoning.toFixed(1) : '0.0'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>

        {/* 思维能力雷达图 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mb-8"
        >
          {radarData.length > 0 && (
            <ThinkingRadarChart data={radarData} />
          )}
        </motion.div>

        {/* 思维能力分析详情 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white rounded-lg shadow-lg p-6"
        >
          <h2 className="text-xl font-bold mb-4 text-gray-800">思维能力详细分析</h2>
          {radarData.length === 0 ? (
            <p className="text-gray-500 text-center py-8">暂无思维评估数据</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {radarData.map((dimension, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-gray-800">{dimension.name}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      dimension.level === '优秀' ? 'bg-green-100 text-green-800' :
                      dimension.level === '良好' ? 'bg-blue-100 text-blue-800' :
                      dimension.level === '一般' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {dimension.level}
                    </span>
                  </div>
                  <div className="mb-2">
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>得分: {dimension.score != null ? dimension.score.toFixed(1) : '0.0'}</span>
                      <span>满分: {dimension.maxScore || 100}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${((dimension.score || 0) / (dimension.maxScore || 100)) * 100}%` }}
                      />
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">{dimension.description}</p>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Analytics;
