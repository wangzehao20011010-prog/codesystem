import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

interface DimensionData {
  name: string;
  score: number;
  maxScore: number;
  feedback?: string;
  suggestions?: string[];
}

interface ThinkingRadarProps {
  data: DimensionData[] | {
    problemAbstraction: number;
    algorithmSelection: number;
    modelInterpretation: number;
    ethicalReasoning: number;
  };
  className?: string;
  height?: number;
}

const ThinkingRadarChart: React.FC<ThinkingRadarProps> = ({ data, className, height = 400 }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    // 初始化图表（确保只初始化一次）
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
    }

    // 检查数据是否有效
    if (!data || (Array.isArray(data) && data.length === 0)) {
      return;
    }

    // 处理数据格式
    let indicators: { name: string; max: number }[] = [];
    let values: number[] = [];

    if (Array.isArray(data)) {
      // 数组格式（来自StudentDashboard）
      indicators = data.map(d => ({ name: d.name, max: d.maxScore }));
      values = data.map(d => d.score);
    } else {
      // 对象格式（来自Analytics）
      indicators = [
        { name: '问题抽象', max: 100 },
        { name: '算法选择', max: 100 },
        { name: '模型理解', max: 100 },
        { name: '伦理推理', max: 100 }
      ];
      values = [
        data.problemAbstraction || 0,
        data.algorithmSelection || 0,
        data.modelInterpretation || 0,
        data.ethicalReasoning || 0
      ];
    }

    const option: echarts.EChartsOption = {
      title: {
        text: '思维能力雷达图',
        left: 'center',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold',
          color: '#1f2937'
        }
      },
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => {
          return `${params.name}: ${params.value.toFixed(1)}分`;
        }
      },
      radar: {
        indicator: indicators,
        center: ['50%', '55%'],
        radius: '65%',
        splitNumber: 4,
        axisName: {
          color: '#4b5563',
          fontSize: 12,
          fontWeight: 500
        },
        splitLine: {
          lineStyle: {
            color: '#e5e7eb'
          }
        },
        splitArea: {
          areaStyle: {
            color: ['rgba(59, 130, 246, 0.05)', 'rgba(59, 130, 246, 0.1)']
          }
        },
        axisLine: {
          lineStyle: {
            color: '#d1d5db'
          }
        }
      },
      series: [
        {
          name: '思维能力',
          type: 'radar',
          data: [
            {
              value: values,
              name: '当前能力',
              areaStyle: {
                color: 'rgba(59, 130, 246, 0.3)'
              },
              lineStyle: {
                color: '#3b82f6',
                width: 2
              },
              itemStyle: {
                color: '#3b82f6',
                borderColor: '#fff',
                borderWidth: 2
              }
            }
          ],
          emphasis: {
            lineStyle: {
              width: 3
            }
          }
        }
      ],
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      }
    };

    chartInstance.current.setOption(option);

    // 响应式调整
    const handleResize = () => {
      chartInstance.current?.resize();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [data]);

  // 清理 - 只在组件卸载时清理
  useEffect(() => {
    return () => {
      if (chartInstance.current) {
        chartInstance.current.dispose();
        chartInstance.current = null;
      }
    };
  }, []);

  return (
    <div className={`bg-white rounded-lg shadow-lg p-6 ${className || ''}`}>
      <div ref={chartRef} style={{ width: '100%', height: `${height}px` }} />
    </div>
  );
};

export default ThinkingRadarChart;