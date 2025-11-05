import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, TrendingUp, Award, Target, BookOpen, Brain } from 'lucide-react';
import { apiService } from '../services/api.ts';
import toast from 'react-hot-toast';
import * as echarts from 'echarts';

interface ClassStats {
  total_students: number;
  active_students: number;
  total_problems: number;
  total_assessments: number;
  average_score: number;
  ability_distribution: {
    beginner: number;
    intermediate: number;
    advanced: number;
    expert: number;
  };
  dimension_averages: {
    problem_abstraction: number;
    algorithm_selection: number;
    model_interpretation: number;
    ethical_reasoning: number;
  };
  problem_completion: { [key: string]: number };
  engagement_rate: number;
}

const ClassAnalytics: React.FC = () => {
  const [stats, setStats] = useState<ClassStats | null>(null);
  const [loading, setLoading] = useState(true);
  const distributionChartRef = React.useRef<HTMLDivElement>(null);
  const radarChartRef = React.useRef<HTMLDivElement>(null);
  const completionChartRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchClassAnalytics();
  }, []);

  useEffect(() => {
    if (stats && distributionChartRef.current) {
      renderDistributionChart();
    }
  }, [stats, distributionChartRef.current]);

  useEffect(() => {
    if (stats && radarChartRef.current) {
      renderRadarChart();
    }
  }, [stats, radarChartRef.current]);

  useEffect(() => {
    if (stats && completionChartRef.current) {
      renderCompletionChart();
    }
  }, [stats, completionChartRef.current]);

  const fetchClassAnalytics = async () => {
    try {
      setLoading(true);
      const response = await apiService.teaching.getClassAnalysis();
      setStats(response);
    } catch (error: any) {
      console.error('获取班级分析失败:', error);
      toast.error('获取数据失败: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const renderDistributionChart = () => {
    if (!stats || !distributionChartRef.current) return;

    const chart = echarts.init(distributionChartRef.current);
    const option: echarts.EChartsOption = {
      title: {
        text: '学生能力分布',
        left: 'center',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold',
          color: '#1f2937'
        }
      },
      tooltip: {
        trigger: 'item',
        formatter: '{b}: {c} ({d}%)'
      },
      legend: {
        orient: 'horizontal',
        bottom: 10,
        textStyle: {
          color: '#4b5563'
        }
      },
      series: [
        {
          name: '能力分布',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2
          },
          label: {
            show: false,
            position: 'center'
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 20,
              fontWeight: 'bold'
            }
          },
          labelLine: {
            show: false
          },
          data: [
            { value: stats.ability_distribution.beginner, name: '初级', itemStyle: { color: '#94a3b8' } },
            { value: stats.ability_distribution.intermediate, name: '中级', itemStyle: { color: '#60a5fa' } },
            { value: stats.ability_distribution.advanced, name: '高级', itemStyle: { color: '#a855f7' } },
            { value: stats.ability_distribution.expert, name: '专家', itemStyle: { color: '#f59e0b' } }
          ]
        }
      ]
    };
    chart.setOption(option);

    return () => {
      chart.dispose();
    };
  };

  const renderRadarChart = () => {
    if (!stats || !radarChartRef.current) return;

    const chart = echarts.init(radarChartRef.current);
    const option: echarts.EChartsOption = {
      title: {
        text: '班级平均思维能力',
        left: 'center',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold',
          color: '#1f2937'
        }
      },
      tooltip: {
        trigger: 'item'
      },
      radar: {
        indicator: [
          { name: '问题抽象', max: 100 },
          { name: '算法选择', max: 100 },
          { name: '模型解释', max: 100 },
          { name: '伦理思辨', max: 100 }
        ],
        shape: 'polygon',
        splitNumber: 5,
        axisName: {
          color: '#4b5563',
          fontSize: 12
        },
        splitArea: {
          areaStyle: {
            color: ['rgba(59, 130, 246, 0.05)', 'rgba(59, 130, 246, 0.1)']
          }
        }
      },
      series: [
        {
          name: '班级平均',
          type: 'radar',
          data: [
            {
              value: [
                stats.dimension_averages.problem_abstraction,
                stats.dimension_averages.algorithm_selection,
                stats.dimension_averages.model_interpretation,
                stats.dimension_averages.ethical_reasoning
              ],
              name: '平均分',
              areaStyle: {
                color: 'rgba(59, 130, 246, 0.3)'
              },
              lineStyle: {
                color: '#3b82f6',
                width: 2
              },
              itemStyle: {
                color: '#3b82f6'
              }
            }
          ]
        }
      ]
    };
    chart.setOption(option);

    return () => {
      chart.dispose();
    };
  };

  const renderCompletionChart = () => {
    if (!stats || !completionChartRef.current) return;

    const chart = echarts.init(completionChartRef.current);
    const problems = Object.keys(stats.problem_completion);
    const counts = Object.values(stats.problem_completion);

    const option: echarts.EChartsOption = {
      title: {
        text: '题目完成情况',
        left: 'center',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold',
          color: '#1f2937'
        }
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '10%',
        top: '15%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: problems,
        axisLabel: {
          interval: 0,
          rotate: 30,
          fontSize: 10
        }
      },
      yAxis: {
        type: 'value',
        name: '完成人次'
      },
      series: [
        {
          data: counts,
          type: 'bar',
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#60a5fa' },
              { offset: 1, color: '#3b82f6' }
            ]),
            borderRadius: [4, 4, 0, 0]
          },
          emphasis: {
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#3b82f6' },
                { offset: 1, color: '#2563eb' }
              ])
            }
          }
        }
      ]
    };
    chart.setOption(option);

    return () => {
      chart.dispose();
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">暂无数据</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">班级数据分析</h1>
          <p className="text-gray-600 mt-2">全面了解班级学习情况和能力分布</p>
        </div>

        {/* 概览卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-lg p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">学生总数</p>
                <p className="text-3xl font-bold text-gray-800">{stats.total_students}</p>
                <p className="text-sm text-green-600 mt-1">活跃: {stats.active_students}</p>
              </div>
              <div className="bg-blue-500 p-3 rounded-lg">
                <Users className="w-8 h-8 text-white" />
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
                <p className="text-gray-500 text-sm mb-1">题目总数</p>
                <p className="text-3xl font-bold text-gray-800">{stats.total_problems}</p>
              </div>
              <div className="bg-green-500 p-3 rounded-lg">
                <BookOpen className="w-8 h-8 text-white" />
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
                <p className="text-gray-500 text-sm mb-1">班级平均分</p>
                <p className="text-3xl font-bold text-gray-800">{(stats.average_score || 0).toFixed(1)}</p>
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
                <p className="text-gray-500 text-sm mb-1">总评估次数</p>
                <p className="text-3xl font-bold text-gray-800">{stats.total_assessments || 0}</p>
                <p className="text-sm text-green-600 mt-1">活跃度: {(stats.engagement_rate || 0).toFixed(1)}%</p>
              </div>
              <div className="bg-orange-500 p-3 rounded-lg">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* 图表区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* 能力分布饼图 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-lg shadow-lg p-6"
          >
            <div ref={distributionChartRef} style={{ width: '100%', height: '350px' }}></div>
          </motion.div>

          {/* 班级平均雷达图 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-lg shadow-lg p-6"
          >
            <div ref={radarChartRef} style={{ width: '100%', height: '350px' }}></div>
          </motion.div>
        </div>

        {/* 题目完成情况柱状图 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-lg shadow-lg p-6 mb-8"
        >
          <div ref={completionChartRef} style={{ width: '100%', height: '400px' }}></div>
        </motion.div>

        {/* 思维能力详细分析 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white rounded-lg shadow-lg p-6"
        >
          <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
            <Brain className="w-6 h-6 text-indigo-600" />
            班级思维能力分析
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
              <h3 className="font-semibold text-gray-800 mb-2">问题抽象能力</h3>
              <p className="text-3xl font-bold text-blue-600 mb-2">{(stats.dimension_averages?.problem_abstraction || 0).toFixed(1)}</p>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full"
                  style={{ width: `${stats.dimension_averages?.problem_abstraction || 0}%` }}
                />
              </div>
              <p className="text-xs text-gray-600 mt-2">将复杂问题分解为可处理子问题的能力</p>
            </div>

            <div className="border border-green-200 rounded-lg p-4 bg-green-50">
              <h3 className="font-semibold text-gray-800 mb-2">算法选择能力</h3>
              <p className="text-3xl font-bold text-green-600 mb-2">{(stats.dimension_averages?.algorithm_selection || 0).toFixed(1)}</p>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: `${stats.dimension_averages?.algorithm_selection || 0}%` }}
                />
              </div>
              <p className="text-xs text-gray-600 mt-2">选择合适算法解决问题的能力</p>
            </div>

            <div className="border border-purple-200 rounded-lg p-4 bg-purple-50">
              <h3 className="font-semibold text-gray-800 mb-2">模型解释能力</h3>
              <p className="text-3xl font-bold text-purple-600 mb-2">{(stats.dimension_averages?.model_interpretation || 0).toFixed(1)}</p>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-500 h-2 rounded-full"
                  style={{ width: `${stats.dimension_averages?.model_interpretation || 0}%` }}
                />
              </div>
              <p className="text-xs text-gray-600 mt-2">理解和解释代码模型的能力</p>
            </div>

            <div className="border border-orange-200 rounded-lg p-4 bg-orange-50">
              <h3 className="font-semibold text-gray-800 mb-2">伦理思辨能力</h3>
              <p className="text-3xl font-bold text-orange-600 mb-2">{(stats.dimension_averages?.ethical_reasoning || 0).toFixed(1)}</p>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-orange-500 h-2 rounded-full"
                  style={{ width: `${stats.dimension_averages?.ethical_reasoning || 0}%` }}
                />
              </div>
              <p className="text-xs text-gray-600 mt-2">考虑代码伦理和社会影响的能力</p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ClassAnalytics;

