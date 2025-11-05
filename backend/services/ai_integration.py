import httpx
import json
import time
from typing import Dict, List, Any, Optional
from dataclasses import dataclass
from config import get_settings
import logging

logger = logging.getLogger(__name__)

@dataclass
class AIAnalysisResult:
    thinking_process: str
    strengths: List[str]
    weaknesses: List[str]
    recommendations: List[str]
    dimension_scores: Dict[str, float]
    overall_score: float
    code_quality: Dict[str, float]

class DeepSeekIntegration:
    """硅基流动 DeepSeek V3.1 API 集成服务"""
    
    def __init__(self):
        self.settings = get_settings()
        self.api_key = self.settings.SILICON_FLOW_API_KEY
        self.base_url = self.settings.SILICON_FLOW_BASE_URL
        self.model = self.settings.DEEPSEEK_MODEL
        
        # 创建HTTP客户端
        self.client = httpx.AsyncClient(
            base_url=self.base_url,
            headers={
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json"
            },
            timeout=120.0  # 增加到120秒
        )
    
    async def analyze_thinking_process(self, code: str, problem_context: Dict[str, Any]) -> AIAnalysisResult:
        """分析学生的编程思维过程"""
        
        import time
        start_time = time.time()
        
        prompt = self._build_analysis_prompt(code, problem_context)
        
        print(f"[AI] 开始调用DeepSeek API...")
        print(f"[AI] 模型: {self.model}")
        print(f"[AI] 代码长度: {len(code)} 字符")
        
        try:
            response = await self.client.post(
                "/chat/completions",
                json={
                    "model": self.model,
                    "messages": [
                        {
                            "role": "system",
                            "content": """你是一个专业的编程思维分析专家，专门评估学生的Python编程思维能力。
                            
你的任务是：
1. 分析学生的代码逻辑和问题解决思路
2. 评估其在问题抽象、算法选择、模型解释、伦理思辨等维度的表现
3. 提供具体的改进建议和学习指导
4. 给出量化的评分和建设性反馈

请使用JSON格式返回分析结果，包含以下字段：
- thinking_process: 对学生思维过程的描述
- strengths: 优势列表
- weaknesses: 需要改进的方面
- recommendations: 具体建议
- dimension_scores: 各维度得分(0-100)
- overall_score: 总体得分(0-100)
- code_quality: 代码质量评估
"""
                        },
                        {
                            "role": "user",
                            "content": prompt
                        }
                    ],
                    "temperature": 0.7,
                    "max_tokens": 2000,
                    "response_format": {"type": "json_object"}
                }
            )
            
            elapsed = time.time() - start_time
            print(f"[AI] API调用完成，耗时: {elapsed:.2f}秒")
            
            if response.status_code != 200:
                print(f"[AI错误] API返回错误状态: {response.status_code}")
                print(f"[AI错误] 错误详情: {response.text[:500]}")
                logger.error(f"AI API调用失败: {response.status_code} - {response.text}")
                raise Exception(f"AI分析失败: {response.status_code}")
            
            result = response.json()
            content = result["choices"][0]["message"]["content"]
            
            print(f"[AI] 收到响应，内容长度: {len(content)} 字符")
            
            # 解析JSON响应
            analysis_data = json.loads(content)
            
            print(f"[AI] JSON解析成功，总分: {analysis_data.get('overall_score', 0)}")
            
            return AIAnalysisResult(
                thinking_process=analysis_data.get("thinking_process", ""),
                strengths=analysis_data.get("strengths", []),
                weaknesses=analysis_data.get("weaknesses", []),
                recommendations=analysis_data.get("recommendations", []),
                dimension_scores=analysis_data.get("dimension_scores", {}),
                overall_score=analysis_data.get("overall_score", 0),
                code_quality=analysis_data.get("code_quality", {})
            )
            
        except httpx.TimeoutException as te:
            print(f"[AI错误] 请求超时: {str(te)}")
            logger.error(f"AI API超时: {str(te)}")
            raise Exception("AI分析超时，请稍后重试")
        except Exception as e:
            print(f"[AI错误] 发生异常: {type(e).__name__}: {str(e)}")
            import traceback
            traceback.print_exc()
            logger.error(f"AI分析过程出错: {str(e)}")
            raise  # 重新抛出异常，让上层处理
    
    def _build_analysis_prompt(self, code: str, problem_context: Dict[str, Any]) -> str:
        """构建分析提示"""
        
        problem_statement = problem_context.get("problem_statement", "")
        expected_approaches = problem_context.get("expected_approaches", [])
        assessment_criteria = problem_context.get("assessment_criteria", {})
        
        return f"""
请分析以下Python代码的编程思维质量：

**问题描述**：
{problem_statement}

**学生代码**：
```python
{code}
```

**预期解题思路**：
{chr(10).join(f"- {approach}" for approach in expected_approaches)}

**评估标准**：
{json.dumps(assessment_criteria, ensure_ascii=False, indent=2)}

请从以下维度评估学生的编程思维：

1. **问题抽象能力** (25分)
   - 是否正确理解问题本质
   - 能否将复杂问题分解为可处理的子问题
   - 数据抽象和模型建立的能力

2. **算法选择能力** (25分)
   - 算法选择的合理性
   - 时间和空间复杂度考虑
   - 算法优化的思路

3. **模型解释能力** (25分)
   - 代码的可读性和注释
   - 变量命名的合理性
   - 代码结构的清晰度

4. **伦理思辨能力** (25分)
   - 代码的健壮性和错误处理
   - 边界条件的考虑
   - 代码的社会责任感

请提供：
- 详细的思维过程分析
- 具体的优势和不足
- 针对性的改进建议
- 各维度的评分(0-100)
- 总体评分
- 代码质量评估
"""
    
    async def generate_thinking_questions(self, current_level: Dict[str, Any]) -> List[Dict[str, Any]]:
        """根据学生当前水平生成思维训练问题"""
        
        prompt = f"""
基于以下学生能力水平，生成3-5个针对性的Python编程思维训练问题：

当前能力水平：
{json.dumps(current_level, ensure_ascii=False, indent=2)}

要求：
1. 问题难度要适合学生当前水平，略有挑战性
2. 涵盖不同的思维维度（问题抽象、算法选择、模型解释、伦理思辨）
3. 问题要有明确的场景和实际意义
4. 提供完整的题目描述、输入输出格式、样例和提示
5. 标注主要考察的思维维度

请以JSON格式返回，包含以下字段：
- questions: 问题列表，每个问题包含：
  - title: 题目标题
  - description: 题目描述
  - input_format: 输入格式
  - output_format: 输出格式
  - sample_input: 样例输入
  - sample_output: 样例输出
  - thinking_focus: 主要考察的思维维度
  - difficulty: 难度等级
  - hints: 提示信息
"""
        
        try:
            response = await self.client.post(
                "/chat/completions",
                json={
                    "model": self.model,
                    "messages": [
                        {
                            "role": "system",
                            "content": "你是一个专业的编程教育专家，擅长设计编程思维训练题目。"
                        },
                        {
                            "role": "user",
                            "content": prompt
                        }
                    ],
                    "temperature": 0.8,
                    "max_tokens": 2000,
                    "response_format": {"type": "json_object"}
                }
            )
            
            if response.status_code == 200:
                result = response.json()
                content = result["choices"][0]["message"]["content"]
                data = json.loads(content)
                return data.get("questions", [])
            else:
                logger.error(f"生成问题失败: {response.status_code}")
                return []
                
        except Exception as e:
            logger.error(f"生成问题过程出错: {str(e)}")
            return []
    
    async def provide_code_feedback(self, code: str, problem_context: Dict[str, Any]) -> Dict[str, Any]:
        """提供代码改进反馈"""
        
        prompt = f"""
请为以下Python代码提供详细的改进建议：

**问题背景**：
{problem_context.get("problem_statement", "")}

**当前代码**：
```python
{code}
```

请分析：
1. 代码的优点和亮点
2. 存在的问题和不足
3. 具体的改进建议（提供修改后的代码示例）
4. 性能优化建议
5. 可读性改进建议
6. 错误处理增强建议

以JSON格式返回，包含：
- strengths: 优点列表
- improvements: 改进建议列表
- optimized_code: 优化后的代码
- performance_tips: 性能优化建议
- readability_tips: 可读性建议
"""
        
        try:
            response = await self.client.post(
                "/chat/completions",
                json={
                    "model": self.model,
                    "messages": [
                        {
                            "role": "system",
                            "content": "你是一个经验丰富的Python编程导师，擅长提供建设性的代码改进建议。"
                        },
                        {
                            "role": "user",
                            "content": prompt
                        }
                    ],
                    "temperature": 0.6,
                    "max_tokens": 2000,
                    "response_format": {"type": "json_object"}
                }
            )
            
            if response.status_code == 200:
                result = response.json()
                content = result["choices"][0]["message"]["content"]
                return json.loads(content)
            else:
                logger.error(f"获取代码反馈失败: {response.status_code}")
                return {}
                
        except Exception as e:
            logger.error(f"获取代码反馈过程出错: {str(e)}")
            return {}
    
    def _get_default_analysis_result(self) -> AIAnalysisResult:
        """获取默认分析结果（当AI服务不可用时）"""
        return AIAnalysisResult(
            thinking_process="基于代码结构进行基础分析...",
            strengths=["代码能够正确运行", "基本逻辑清晰"],
            weaknesses=["需要更深入的AI分析来获得详细反馈"],
            recommendations=["继续练习编程思维", "尝试更复杂的题目"],
            dimension_scores={
                "problem_abstraction": 60.0,
                "algorithm_selection": 60.0,
                "model_interpretation": 60.0,
                "ethical_reasoning": 60.0
            },
            overall_score=60.0,
            code_quality={
                "readability": 60.0,
                "efficiency": 60.0,
                "maintainability": 60.0,
                "innovation": 60.0
            }
        )
    
    async def close(self):
        """关闭HTTP客户端"""
        await self.client.aclose()

# 全局AI服务实例
_ai_service = None

def get_ai_service() -> DeepSeekIntegration:
    """获取AI服务实例"""
    global _ai_service
    if _ai_service is None:
        _ai_service = DeepSeekIntegration()
    return _ai_service