import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

interface GrowthDataPoint {
  timestamp: string;
  problemAbstraction: number;
  algorithmSelection: number;
  modelInterpretation: number;
  ethicalReasoning: number;
  overallScore: number;
}

interface GrowthChartProps {
  data: GrowthDataPoint[];
}

const GrowthChart: React.FC<GrowthChartProps> = ({ data }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current || !data || data.length === 0) return;

    // 初始化图表（确保只初始化一次）
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
    }

    // 处理数据
    const timestamps = data.map(item => {
      const date = new Date(item.timestamp);
      return `${date.getMonth() + 1}/${date.getDate()}`;
    });

    const option: echarts.EChartsOption = {
      title: {
        text: '学习成长曲线',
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
          type: 'cross',
          label: {
            backgroundColor: '#6366f1'
          }
        },
        formatter: (params: any) => {
          let result = `<div style="font-weight: bold; margin-bottom: 5px;">${params[0].name}</div>`;
          params.forEach((item: any) => {
            result += `
              <div style="display: flex; align-items: center; margin: 2px 0;">
                <span style="display: inline-block; width: 10px; height: 10px; background-color: ${item.color}; border-radius: 50%; margin-right: 5px;"></span>
                <span>${item.seriesName}: ${item.value.toFixed(1)}分</span>
              </div>
            `;
          });
          return result;
        }
      },
      legend: {
        data: ['总分', '问题抽象', '算法选择', '模型理解', '伦理推理'],
        top: 30,
        textStyle: {
          fontSize: 12,
          color: '#4b5563'
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '10%',
        top: '20%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: timestamps,
        axisLabel: {
          color: '#6b7280',
          fontSize: 11
        },
        axisLine: {
          lineStyle: {
            color: '#e5e7eb'
          }
        }
      },
      yAxis: {
        type: 'value',
        name: '分数',
        min: 0,
        max: 100,
        axisLabel: {
          color: '#6b7280',
          fontSize: 11,
          formatter: '{value}'
        },
        splitLine: {
          lineStyle: {
            color: '#f3f4f6',
            type: 'dashed'
          }
        },
        axisLine: {
          lineStyle: {
            color: '#e5e7eb'
          }
        }
      },
      series: [
        {
          name: '总分',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          data: data.map(item => item.overallScore || 0),
          lineStyle: {
            width: 3,
            color: '#3b82f6'
          },
          itemStyle: {
            color: '#3b82f6',
            borderColor: '#fff',
            borderWidth: 2
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              {
                offset: 0,
                color: 'rgba(59, 130, 246, 0.3)'
              },
              {
                offset: 1,
                color: 'rgba(59, 130, 246, 0.05)'
              }
            ])
          },
          emphasis: {
            focus: 'series',
            itemStyle: {
              borderWidth: 3
            }
          }
        },
        {
          name: '问题抽象',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 4,
          data: data.map(item => item.problemAbstraction || 0),
          lineStyle: {
            width: 2,
            color: '#10b981'
          },
          itemStyle: {
            color: '#10b981'
          }
        },
        {
          name: '算法选择',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 4,
          data: data.map(item => item.algorithmSelection || 0),
          lineStyle: {
            width: 2,
            color: '#f59e0b'
          },
          itemStyle: {
            color: '#f59e0b'
          }
        },
        {
          name: '模型理解',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 4,
          data: data.map(item => item.modelInterpretation || 0),
          lineStyle: {
            width: 2,
            color: '#8b5cf6'
          },
          itemStyle: {
            color: '#8b5cf6'
          }
        },
        {
          name: '伦理推理',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 4,
          data: data.map(item => item.ethicalReasoning || 0),
          lineStyle: {
            width: 2,
            color: '#ec4899'
          },
          itemStyle: {
            color: '#ec4899'
          }
        }
      ]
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

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold mb-4">学习成长曲线</h3>
        <div className="text-gray-500 text-center py-16">
          暂无学习记录，完成更多题目后将显示成长曲线
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div ref={chartRef} style={{ width: '100%', height: '400px' }} />
    </div>
  );
};

export default GrowthChart;
