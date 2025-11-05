# 系统架构设计

## 整体架构

```
┌─────────────────────────────────────────────────────────────┐
│                    前端界面层 (React + TypeScript)              │
├─────────────────────────────────────────────────────────────┤
│  用户界面  │  代码编辑器  │  可视化仪表盘  │  评估报告  │  管理面板  │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                    API网关 (FastAPI)                        │
├─────────────────────────────────────────────────────────────┤
│  用户认证  │  题目管理  │  代码评测  │  数据分析  │  报告生成  │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                    业务逻辑层                               │
├─────────────────────────────────────────────────────────────┤
│  思维评估引擎  │  AI评判服务  │  学习分析  │  进度追踪  │  反馈系统  │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                    数据存储层                               │
├─────────────────────────────────────────────────────────────┤
│  用户数据  │  题目库  │  代码提交  │  评估结果  │  学习日志  │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                    外部服务层                               │
├─────────────────────────────────────────────────────────────┤
│  硅基流动API  │  代码执行环境  │  文件存储  │  消息队列  │
└─────────────────────────────────────────────────────────────┘
```

## 核心组件设计

### 1. 思维评估引擎

```python
class ThinkingAssessmentEngine:
    """思维评估引擎核心类"""
    
    def __init__(self):
        self.dimensions = {
            'problem_abstraction': ProblemAbstractionEvaluator(),
            'algorithm_selection': AlgorithmSelectionEvaluator(),
            'model_interpretation': ModelInterpretationEvaluator(),
            'ethical_reasoning': EthicalReasoningEvaluator()
        }
        self.ai_service = DeepSeekIntegration()
    
    def assess_coding_thinking(self, code, problem_context):
        """评估编程思维"""
        assessment = {}
        
        # 多维度评估
        for dimension, evaluator in self.dimensions.items():
            score, feedback = evaluator.evaluate(code, problem_context)
            assessment[dimension] = {
                'score': score,
                'feedback': feedback,
                'suggestions': evaluator.get_suggestions()
            }
        
        # AI深度分析
        ai_analysis = self.ai_service.analyze_thinking_process(
            code, problem_context
        )
        assessment['ai_insights'] = ai_analysis
        
        return assessment
```

### 2. 可视化组件架构

```typescript
interface ThinkingVisualizationProps {
  assessmentData: AssessmentData;
  userProgress: UserProgress;
  comparisonData?: ComparisonData;
}

const ThinkingDashboard: React.FC<ThinkingVisualizationProps> = ({
  assessmentData,
  userProgress,
  comparisonData
}) => {
  return (
    <div className="thinking-dashboard">
      {/* 思维能力雷达图 */}
      <ThinkingRadarChart data={assessmentData.dimensions} />
      
      {/* 成长轨迹图 */}
      <GrowthTrajectoryChart data={userProgress.history} />
      
      {/* 能力分布热力图 */}
      <CapabilityHeatmap data={assessmentData.breakdown} />
      
      {/* 对比分析图 */}
      {comparisonData && (
        <ComparisonChart 
          personal={userProgress}
          groupAverage={comparisonData.average}
        />
      )}
    </div>
  );
};
```

### 3. 数据流设计

```
用户提交代码
    ↓
代码预处理（语法检查、结构分析）
    ↓
多维度思维评估
    ├── 问题抽象分析
    ├── 算法选择评估
    ├── 代码解释检测
    └── 伦理思辨检查
    ↓
AI深度分析（硅基流动API）
    ↓
评估结果聚合
    ↓
可视化展示
    ├── 个人能力雷达图
    ├── 成长轨迹曲线
    └── 改进建议生成
```

## 技术实现细节

### 前端组件结构

```
src/
├── components/
│   ├── CodeEditor/          # 代码编辑器组件
│   ├── ThinkingRadar/       # 思维雷达图
│   ├── GrowthChart/         # 成长轨迹图
│   ├── AssessmentReport/    # 评估报告
│   └── Dashboard/           # 主仪表盘
├── pages/
│   ├── StudentDashboard/    # 学生主页
│   ├── TeacherDashboard/    # 教师主页
│   ├── ProblemSolver/       # 题目解答页
│   └── Analytics/           # 数据分析页
├── services/
│   ├── api.ts              # API服务
│   ├── auth.ts             # 认证服务
│   └── websocket.ts        # 实时通信
└── utils/
    ├── thinkingEvaluator.ts  # 思维评估工具
    ├── dataProcessor.ts     # 数据处理
    └── visualHelpers.ts     # 可视化辅助
```

### 后端服务结构

```
backend/
├── api/
│   ├── auth.py             # 认证接口
│   ├── problems.py         # 题目管理
│   ├── assessment.py       # 评估接口
│   └── analytics.py        # 数据分析
├── services/
│   ├── thinking_engine.py  # 思维评估引擎
│   ├── ai_integration.py   # AI集成服务
│   ├── code_executor.py    # 代码执行器
│   └── data_analyzer.py   # 数据分析器
├── models/
│   ├── user.py             # 用户模型
│   ├── problem.py          # 题目模型
│   ├── assessment.py       # 评估模型
│   └── progress.py         # 进度模型
└── utils/
    ├── evaluators/         # 评估器集合
    ├── visualizers/        # 可视化工具
    └── helpers/            # 辅助函数
```

## 数据库设计

### 核心数据表

```sql
-- 用户表
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    username VARCHAR(50) UNIQUE,
    email VARCHAR(100) UNIQUE,
    role ENUM('student', 'teacher', 'admin'),
    created_at TIMESTAMP
);

-- 题目表
CREATE TABLE problems (
    id INTEGER PRIMARY KEY,
    title VARCHAR(200),
    description TEXT,
    difficulty ENUM('easy', 'medium', 'hard'),
    thinking_focus JSON, -- 思维训练重点
    test_cases JSON,
    created_at TIMESTAMP
);

-- 代码提交表
CREATE TABLE submissions (
    id INTEGER PRIMARY KEY,
    user_id INTEGER,
    problem_id INTEGER,
    code TEXT,
    language VARCHAR(20),
    thinking_assessment JSON, -- 思维评估结果
    created_at TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (problem_id) REFERENCES problems(id)
);

-- 思维评估记录表
CREATE TABLE thinking_assessments (
    id INTEGER PRIMARY KEY,
    user_id INTEGER,
    submission_id INTEGER,
    dimension_scores JSON, -- 各维度得分
    overall_score FLOAT,
    ai_analysis TEXT,
    feedback JSON,
    created_at TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (submission_id) REFERENCES submissions(id)
);

-- 学习进度表
CREATE TABLE learning_progress (
    id INTEGER PRIMARY KEY,
    user_id INTEGER,
    dimension_progress JSON, -- 各维度进度
    total_problems_solved INTEGER,
    thinking_growth_score FLOAT,
    last_activity TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

## AI集成设计

### 硅基流动API封装

```python
class DeepSeekIntegration:
    """DeepSeek V3.1集成服务"""
    
    def __init__(self, api_key: str):
        self.client = DeepSeekClient(api_key)
        self.model = "deepseek-ai/DeepSeek-V3.1-Terminus"
    
    def analyze_thinking_process(self, code: str, problem_context: dict) -> dict:
        """分析思维过程"""
        prompt = self._build_analysis_prompt(code, problem_context)
        
        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": "你是一个专业的编程思维分析专家..."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=2000
        )
        
        return self._parse_analysis_response(response)
    
    def generate_thinking_questions(self, current_level: dict) -> list:
        """生成思维训练问题"""
        prompt = f"基于学生当前能力水平{current_level}，生成针对性的思维训练问题..."
        
        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}]
        )
        
        return self._parse_questions_response(response)
```

## 可视化实现

### 思维雷达图

```typescript
import * as echarts from 'echarts';

const ThinkingRadarChart: React.FC<{data: DimensionData[]}> = ({data}) => {
  const option = {
    title: {
      text: '编程思维能力评估'
    },
    radar: {
      indicator: data.map(item => ({
        name: item.name,
        max: 100
      })),
      radius: '60%'
    },
    series: [{
      type: 'radar',
      data: [{
        value: data.map(item => item.score),
        name: '当前能力水平',
        areaStyle: {
          color: 'rgba(64, 224, 208, 0.3)'
        },
        lineStyle: {
          color: '#40E0D0'
        }
      }]
    }]
  };

  return (
    <ReactECharts 
      option={option} 
      style={{height: '400px', width: '100%'}} 
    />
  );
};
```

### 成长轨迹图

```typescript
const GrowthTrajectoryChart: React.FC<{data: ProgressData[]}> = ({data}) => {
  const option = {
    title: {
      text: '思维成长轨迹'
    },
    xAxis: {
      type: 'time',
      name: '时间'
    },
    yAxis: {
      type: 'value',
      name: '能力得分',
      min: 0,
      max: 100
    },
    series: [
      {
        name: '问题抽象',
        type: 'line',
        data: data.map(item => [item.timestamp, item.problemAbstraction]),
        smooth: true
      },
      {
        name: '算法选择',
        type: 'line',
        data: data.map(item => [item.timestamp, item.algorithmSelection]),
        smooth: true
      },
      {
        name: '模型解释',
        type: 'line',
        data: data.map(item => [item.timestamp, item.modelInterpretation]),
        smooth: true
      },
      {
        name: '伦理思辨',
        type: 'line',
        data: data.map(item => [item.timestamp, item.ethicalReasoning]),
        smooth: true
      }
    ],
    legend: {
      data: ['问题抽象', '算法选择', '模型解释', '伦理思辨']
    }
  };

  return (
    <ReactECharts 
      option={option} 
      style={{height: '400px', width: '100%'}} 
    />
  );
};
```

## 性能优化

### 前端优化
- 组件懒加载
- 虚拟滚动
- 数据缓存
- 图片优化

### 后端优化
- 数据库索引
- 缓存策略
- 异步处理
- 负载均衡

### AI调用优化
- 请求缓存
- 批量处理
- 超时控制
- 错误重试

## 安全考虑

### 数据安全
- 用户数据加密
- API访问控制
- SQL注入防护
- XSS攻击防护

### 代码安全
- 沙箱执行环境
- 资源使用限制
- 恶意代码检测
- 超时机制

这个架构设计充分体现了教改课题中"思维成长可视化"的核心理念，通过技术手段将抽象的编程思维能力转化为可观察、可量化的指标，为教学提供精准的指导和反馈。