from typing import Dict, List, Any, Optional
from dataclasses import dataclass
from enum import Enum
import re
import ast
import time
from services.ai_integration import get_ai_service, AIAnalysisResult

class ThinkingDimension(str, Enum):
    PROBLEM_ABSTRACTION = "problem_abstraction"
    ALGORITHM_SELECTION = "algorithm_selection"
    MODEL_INTERPRETATION = "model_interpretation"
    ETHICAL_REASONING = "ethical_reasoning"

@dataclass
class DimensionScore:
    dimension: ThinkingDimension
    score: float
    max_score: float
    feedback: str
    suggestions: List[str]
    level: str

@dataclass
class ThinkingAssessmentResult:
    overall_score: float
    dimensions: List[DimensionScore]
    ai_analysis: Optional[AIAnalysisResult]
    code_quality: Dict[str, float]
    recommendations: List[str]
    processing_time: float

class ProblemAbstractionEvaluator:
    """问题抽象能力评估器"""
    
    def evaluate(self, code: str, problem_context: Dict[str, Any]) -> DimensionScore:
        """评估问题抽象能力"""
        score = 0.0
        feedback = []
        suggestions = []
        
        try:
            tree = ast.parse(code)
            
            # 1. 函数定义和使用 (25分)
            functions = [node for node in ast.walk(tree) if isinstance(node, ast.FunctionDef)]
            if functions:
                score += 15
                feedback.append("能够使用函数进行模块化设计")
                
                # 检查函数命名的合理性
                good_names = [f for f in functions if self._is_meaningful_name(f.name)]
                if len(good_names) == len(functions):
                    score += 10
                    feedback.append("函数命名具有良好的描述性")
                else:
                    suggestions.append("改进函数命名，使其更具描述性")
            else:
                suggestions.append("考虑使用函数来模块化代码")
            
            # 2. 数据结构和变量使用 (25分)
            variables = [node for node in ast.walk(tree) if isinstance(node, ast.Name)]
            var_names = [node.id for node in variables]
            
            meaningful_vars = [name for name in var_names if self._is_meaningful_name(name)]
            if len(meaningful_vars) > len(var_names) * 0.7:
                score += 15
                feedback.append("变量命名清晰易懂")
            else:
                suggestions.append("使用更具描述性的变量名")
            
            # 检查复杂数据结构的使用
            has_complex_data = any(
                isinstance(node, (ast.Dict, ast.List, ast.Set))
                for node in ast.walk(tree)
            )
            if has_complex_data:
                score += 10
                feedback.append("适当使用了复合数据结构")
            
            # 3. 问题分解能力 (25分)
            # 检查是否有良好的控制流结构
            has_proper_control_flow = any(
                isinstance(node, (ast.If, ast.For, ast.While))
                for node in ast.walk(tree)
            )
            if has_proper_control_flow:
                score += 15
                feedback.append("展现了良好的逻辑分解能力")
            
            # 检查代码复杂度
            complexity = self._calculate_complexity(tree)
            if complexity < 10:  # 复杂度适中
                score += 10
                feedback.append("代码复杂度控制良好")
            else:
                suggestions.append("考虑进一步分解复杂逻辑")
            
            # 4. 边界条件处理 (25分)
            has_error_handling = any(
                isinstance(node, ast.Try)
                for node in ast.walk(tree)
            )
            if has_error_handling:
                score += 15
                feedback.append("考虑了异常处理")
            
            # 检查输入验证
            if self._has_input_validation(code):
                score += 10
                feedback.append("进行了输入验证")
            else:
                suggestions.append("增加输入数据的验证")
            
        except SyntaxError:
            feedback.append("代码存在语法错误")
            suggestions.append("先修复语法错误再进行评估")
        
        # 确定等级
        level = self._determine_level(score)
        
        return DimensionScore(
            dimension=ThinkingDimension.PROBLEM_ABSTRACTION,
            score=min(score, 100),
            max_score=100,
            feedback="; ".join(feedback) if feedback else "需要改进问题抽象能力",
            suggestions=suggestions,
            level=level
        )
    
    def _is_meaningful_name(self, name: str) -> bool:
        """检查命名是否有意义"""
        if len(name) < 3:
            return False
        # 避免单字母变量名（除了循环变量）
        if len(name) == 1 and name not in ['i', 'j', 'k', 'x', 'y', 'z']:
            return False
        return True
    
    def _calculate_complexity(self, tree: ast.AST) -> int:
        """计算代码复杂度"""
        complexity = 0
        for node in ast.walk(tree):
            if isinstance(node, (ast.If, ast.For, ast.While)):
                complexity += 1
            elif isinstance(node, ast.ExceptHandler):
                complexity += 1
        return complexity
    
    def _has_input_validation(self, code: str) -> bool:
        """检查是否有输入验证"""
        validation_patterns = [
            r'if.*isinstance',
            r'if.*type\(',
            r'try:',
            r'except',
            r'raise.*Error',
            r'assert'
        ]
        return any(re.search(pattern, code, re.IGNORECASE) for pattern in validation_patterns)
    
    def _determine_level(self, score: float) -> str:
        """根据分数确定等级"""
        if score >= 80:
            return "expert"
        elif score >= 65:
            return "advanced"
        elif score >= 50:
            return "intermediate"
        else:
            return "beginner"

class AlgorithmSelectionEvaluator:
    """算法选择能力评估器"""
    
    def evaluate(self, code: str, problem_context: Dict[str, Any]) -> DimensionScore:
        """评估算法选择能力"""
        score = 0.0
        feedback = []
        suggestions = []
        
        try:
            tree = ast.parse(code)
            
            # 1. 算法复杂度意识 (25分)
            # 检查是否有复杂度优化
            if self._has_efficient_algorithms(tree):
                score += 20
                feedback.append("选择了高效的算法")
            else:
                suggestions.append("考虑算法的时间复杂度优化")
            
            # 检查是否有不必要的嵌套循环
            nested_loops = self._count_nested_loops(tree)
            if nested_loops <= 2:
                score += 5
                feedback.append("避免了过度嵌套的循环")
            else:
                suggestions.append("减少嵌套循环的层数")
            
            # 2. 数据结构选择 (25分)
            appropriate_data_structures = self._check_data_structures(tree)
            if appropriate_data_structures:
                score += 20
                feedback.append("选择了合适的数据结构")
            else:
                suggestions.append("考虑使用更合适的数据结构")
            
            # 检查是否使用了Python内置的高效函数
            builtin_functions = self._count_builtin_functions(tree)
            if builtin_functions > 0:
                score += 5
                feedback.append("利用了Python内置函数")
            
            # 3. 算法实现质量 (25分)
            implementation_quality = self._assess_implementation(tree)
            score += implementation_quality
            
            if implementation_quality > 15:
                feedback.append("算法实现质量良好")
            else:
                suggestions.append("改进算法的实现方式")
            
            # 4. 优化意识 (25分)
            optimization_attempts = self._detect_optimizations(tree)
            if optimization_attempts:
                score += 20
                feedback.append("展现了优化意识")
            else:
                suggestions.append("考虑性能优化机会")
            
            # 检查是否有早停条件
            early_exits = self._count_early_exits(tree)
            if early_exits > 0:
                score += 5
                feedback.append("使用了早停优化")
            
        except SyntaxError:
            feedback.append("代码存在语法错误")
            suggestions.append("先修复语法错误")
        
        level = self._determine_level(score)
        
        return DimensionScore(
            dimension=ThinkingDimension.ALGORITHM_SELECTION,
            score=min(score, 100),
            max_score=100,
            feedback="; ".join(feedback) if feedback else "需要改进算法选择能力",
            suggestions=suggestions,
            level=level
        )
    
    def _has_efficient_algorithms(self, tree: ast.AST) -> bool:
        """检查是否使用了高效算法"""
        # 检查排序、搜索等算法的使用
        efficient_patterns = [
            "sort", "sorted", "binary_search", "hash", "set", "dict",
            "heap", "queue", "deque", "bisect"
        ]
        
        for node in ast.walk(tree):
            if isinstance(node, ast.Name) and node.id in efficient_patterns:
                return True
            elif isinstance(node, ast.Attribute) and node.attr in efficient_patterns:
                return True
        
        return False
    
    def _count_nested_loops(self, tree: ast.AST) -> int:
        """计算嵌套循环的最大深度"""
        max_depth = 0
        
        for node in ast.walk(tree):
            if isinstance(node, ast.For):
                depth = 1
                parent = node
                while hasattr(parent, 'parent'):
                    parent = parent.parent
                    if isinstance(parent, ast.For):
                        depth += 1
                max_depth = max(max_depth, depth)
        
        return max_depth
    
    def _check_data_structures(self, tree: ast.AST) -> bool:
        """检查数据结构选择的合理性"""
        # 检查是否使用了合适的数据结构
        good_structures = [ast.Dict, ast.Set]  # 哈希结构通常更高效
        for node in ast.walk(tree):
            if any(isinstance(node, struct) for struct in good_structures):
                return True
        return False
    
    def _count_builtin_functions(self, tree: ast.AST) -> int:
        """计算内置函数的使用数量"""
        builtin_functions = [
            "len", "max", "min", "sum", "any", "all", "map", "filter", "zip"
        ]
        count = 0
        for node in ast.walk(tree):
            if isinstance(node, ast.Name) and node.id in builtin_functions:
                count += 1
        return count
    
    def _assess_implementation(self, tree: ast.AST) -> float:
        """评估算法实现质量"""
        score = 0.0
        
        # 检查代码结构
        functions = [node for node in ast.walk(tree) if isinstance(node, ast.FunctionDef)]
        if functions:
            score += 8
        
        # 检查注释
        has_comments = any(isinstance(node, ast.Expr) and isinstance(node.value, ast.Str) 
                          for node in ast.walk(tree))
        if has_comments:
            score += 7
        
        return score
    
    def _detect_optimizations(self, tree: ast.AST) -> bool:
        """检测优化尝试"""
        optimization_patterns = [
            "break", "continue", "return"  # 早停
        ]
        
        for node in ast.walk(tree):
            if isinstance(node, (ast.Break, ast.Continue, ast.Return)):
                return True
        
        return False
    
    def _count_early_exits(self, tree: ast.AST) -> int:
        """计算早停语句的数量"""
        count = 0
        for node in ast.walk(tree):
            if isinstance(node, (ast.Break, ast.Return)):
                count += 1
        return count
    
    def _determine_level(self, score: float) -> str:
        """根据分数确定等级"""
        if score >= 80:
            return "expert"
        elif score >= 65:
            return "advanced"
        elif score >= 50:
            return "intermediate"
        else:
            return "beginner"

class ModelInterpretationEvaluator:
    """模型解释能力评估器"""
    
    def evaluate(self, code: str, problem_context: Dict[str, Any]) -> DimensionScore:
        """评估模型解释能力"""
        score = 0.0
        feedback = []
        suggestions = []
        
        # 1. 代码可读性 (25分)
        readability_score = self._assess_readability(code)
        score += readability_score
        
        if readability_score > 20:
            feedback.append("代码可读性良好")
        else:
            suggestions.append("改进代码的可读性")
        
        # 2. 注释和文档 (25分)
        documentation_score = self._assess_documentation(code)
        score += documentation_score
        
        if documentation_score > 20:
            feedback.append("有良好的代码注释")
        else:
            suggestions.append("增加代码注释和文档")
        
        # 3. 变量和函数命名 (25分)
        naming_score = self._assess_naming(code)
        score += naming_score
        
        if naming_score > 20:
            feedback.append("命名规范清晰")
        else:
            suggestions.append("改进变量和函数的命名")
        
        # 4. 代码结构和组织 (25分)
        structure_score = self._assess_structure(code)
        score += structure_score
        
        if structure_score > 20:
            feedback.append("代码结构组织良好")
        else:
            suggestions.append("优化代码的结构和组织")
        
        level = self._determine_level(score)
        
        return DimensionScore(
            dimension=ThinkingDimension.MODEL_INTERPRETATION,
            score=min(score, 100),
            max_score=100,
            feedback="; ".join(feedback) if feedback else "需要改进模型解释能力",
            suggestions=suggestions,
            level=level
        )
    
    def _assess_readability(self, code: str) -> float:
        """评估代码可读性"""
        score = 0.0
        lines = code.split('\n')
        
        # 检查行长
        long_lines = [line for line in lines if len(line.strip()) > 80]
        if len(long_lines) < len(lines) * 0.2:
            score += 10
        
        # 检查空行使用
        empty_lines = [line for line in lines if line.strip() == '']
        if len(empty_lines) > 0:
            score += 5
        
        # 检查缩进
        try:
            compile(code, '<string>', 'exec')
            score += 10  # 语法正确，缩进良好
        except:
            pass
        
        return score
    
    def _assess_documentation(self, code: str) -> float:
        """评估代码文档化程度"""
        score = 0.0
        
        # 检查注释
        comment_lines = len([line for line in code.split('\n') if line.strip().startswith('#')])
        total_lines = len([line for line in code.split('\n') if line.strip()])
        
        if comment_lines > 0:
            score += 15
        if comment_lines / total_lines > 0.1:  # 注释比例超过10%
            score += 10
        
        return score
    
    def _assess_naming(self, code: str) -> float:
        """评估命名质量"""
        score = 0.0
        
        try:
            tree = ast.parse(code)
            
            # 检查函数命名
            functions = [node for node in ast.walk(tree) if isinstance(node, ast.FunctionDef)]
            good_func_names = [f for f in functions if len(f.name) > 3 and '_' not in f.name]
            
            if functions:
                score += len(good_func_names) / len(functions) * 15
            
            # 检查变量命名
            variables = [node for node in ast.walk(tree) if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Store)]
            good_var_names = [v for v in variables if len(v.id) > 1 and v.id not in ['a', 'b', 'c', 'x', 'y', 'z']]
            
            if variables:
                score += len(good_var_names) / len(variables) * 10
            
        except:
            pass
        
        return score
    
    def _assess_structure(self, code: str) -> float:
        """评估代码结构"""
        score = 0.0
        
        try:
            tree = ast.parse(code)
            
            # 检查函数使用
            functions = [node for node in ast.walk(tree) if isinstance(node, ast.FunctionDef)]
            if len(functions) > 0:
                score += 15
            if len(functions) > 1:
                score += 10  # 多个函数表示良好的模块化
            
        except:
            pass
        
        return score
    
    def _determine_level(self, score: float) -> str:
        """根据分数确定等级"""
        if score >= 80:
            return "expert"
        elif score >= 65:
            return "advanced"
        elif score >= 50:
            return "intermediate"
        else:
            return "beginner"

class EthicalReasoningEvaluator:
    """伦理思辨能力评估器"""
    
    def evaluate(self, code: str, problem_context: Dict[str, Any]) -> DimensionScore:
        """评估伦理思辨能力"""
        score = 0.0
        feedback = []
        suggestions = []
        
        try:
            tree = ast.parse(code)
            
            # 1. 错误处理 (25分)
            error_handling = self._assess_error_handling(tree)
            score += error_handling
            
            if error_handling > 20:
                feedback.append("有良好的错误处理机制")
            else:
                suggestions.append("增强代码的错误处理能力")
            
            # 2. 输入验证 (25分)
            input_validation = self._assess_input_validation(tree)
            score += input_validation
            
            if input_validation > 20:
                feedback.append("进行了充分的输入验证")
            else:
                suggestions.append("加强输入数据的验证")
            
            # 3. 边界条件处理 (25分)
            boundary_handling = self._assess_boundary_handling(code)
            score += boundary_handling
            
            if boundary_handling > 20:
                feedback.append("考虑了边界条件")
            else:
                suggestions.append("注意处理边界条件")
            
            # 4. 代码健壮性 (25分)
            robustness = self._assess_robustness(tree)
            score += robustness
            
            if robustness > 20:
                feedback.append("代码健壮性良好")
            else:
                suggestions.append("提高代码的健壮性")
            
        except SyntaxError:
            feedback.append("代码存在语法错误")
            suggestions.append("先修复语法错误")
        
        level = self._determine_level(score)
        
        return DimensionScore(
            dimension=ThinkingDimension.ETHICAL_REASONING,
            score=min(score, 100),
            max_score=100,
            feedback="; ".join(feedback) if feedback else "需要改进伦理思辨能力",
            suggestions=suggestions,
            level=level
        )
    
    def _assess_error_handling(self, tree: ast.AST) -> float:
        """评估错误处理能力"""
        score = 0.0
        
        # 检查try-except块
        try_blocks = [node for node in ast.walk(tree) if isinstance(node, ast.Try)]
        if try_blocks:
            score += 15
            
            # 检查具体的异常类型
            for try_block in try_blocks:
                for handler in try_block.handlers:
                    if handler.type:
                        score += 5
                        break
        
        # 检查是否有适当的错误消息
        for node in ast.walk(tree):
            if isinstance(node, ast.Raise):
                score += 5
                break
        
        return score
    
    def _assess_input_validation(self, tree: ast.AST) -> float:
        """评估输入验证能力"""
        score = 0.0
        
        # 检查类型检查
        type_checks = [node for node in ast.walk(tree) 
                      if isinstance(node, ast.If) and self._has_type_check(node)]
        if type_checks:
            score += 15
        
        # 检查值范围验证
        range_checks = [node for node in ast.walk(tree) 
                       if isinstance(node, ast.If) and self._has_range_check(node)]
        if range_checks:
            score += 10
        
        return score
    
    def _has_type_check(self, node: ast.If) -> bool:
        """检查是否有类型检查"""
        # 简化的类型检查检测
        return True  # 简化实现
    
    def _has_range_check(self, node: ast.If) -> bool:
        """检查是否有范围检查"""
        # 简化的范围检查检测
        return True  # 简化实现
    
    def _assess_boundary_handling(self, code: str) -> float:
        """评估边界条件处理"""
        score = 0.0
        
        # 检查空值处理
        if "None" in code or "null" in code.lower():
            score += 10
        
        # 检查空集合处理
        empty_checks = [
            "len(", "empty", "[]", "{}", '""', "''"
        ]
        if any(check in code for check in empty_checks):
            score += 15
        
        return score
    
    def _assess_robustness(self, tree: ast.AST) -> float:
        """评估代码健壮性"""
        score = 0.0
        
        # 检查默认值设置
        for node in ast.walk(tree):
            if isinstance(node, ast.Assign):
                score += 5
                break
        
        # 检查资源管理（文件操作等）
        resource_patterns = ["open(", "with", "close()"]
        code = ast.unparse(tree)
        if any(pattern in code for pattern in resource_patterns):
            score += 15
        
        return score
    
    def _determine_level(self, score: float) -> str:
        """根据分数确定等级"""
        if score >= 80:
            return "expert"
        elif score >= 65:
            return "advanced"
        elif score >= 50:
            return "intermediate"
        else:
            return "beginner"

class ThinkingAssessmentEngine:
    """思维评估引擎"""
    
    def __init__(self):
        self.evaluators = {
            ThinkingDimension.PROBLEM_ABSTRACTION: ProblemAbstractionEvaluator(),
            ThinkingDimension.ALGORITHM_SELECTION: AlgorithmSelectionEvaluator(),
            ThinkingDimension.MODEL_INTERPRETATION: ModelInterpretationEvaluator(),
            ThinkingDimension.ETHICAL_REASONING: EthicalReasoningEvaluator()
        }
        self.ai_service = get_ai_service()
    
    async def assess_coding_thinking(self, code: str, problem_context: Dict[str, Any]) -> ThinkingAssessmentResult:
        """评估编程思维"""
        start_time = time.time()
        
        # 1. 多维度评估
        dimensions = []
        total_score = 0.0
        
        for dimension, evaluator in self.evaluators.items():
            dimension_result = evaluator.evaluate(code, problem_context)
            dimensions.append(dimension_result)
            total_score += dimension_result.score
        
        # 2. AI深度分析
        print("[信息] 开始AI深度分析...")
        try:
            ai_analysis = await self.ai_service.analyze_thinking_process(code, problem_context)
            print("[成功] AI分析完成")
        except Exception as e:
            # 如果AI分析失败，使用默认结果
            print(f"[警告] AI分析失败: {str(e)}")
            ai_analysis = None
        
        # 3. 综合评分
        overall_score = total_score / len(dimensions) if dimensions else 0.0
        
        # 4. 生成建议
        recommendations = self._generate_recommendations(dimensions, ai_analysis)
        
        # 5. 代码质量评估
        code_quality = self._assess_code_quality(code)
        
        processing_time = time.time() - start_time
        
        return ThinkingAssessmentResult(
            overall_score=overall_score,
            dimensions=dimensions,
            ai_analysis=ai_analysis,
            code_quality=code_quality,
            recommendations=recommendations,
            processing_time=processing_time
        )
    
    def _generate_recommendations(self, dimensions: List[DimensionScore], ai_analysis: Optional[AIAnalysisResult]) -> List[str]:
        """生成个性化建议"""
        recommendations = []
        
        # 基于维度评估结果
        for dimension in dimensions:
            if dimension.score < 60:
                recommendations.extend(dimension.suggestions)
        
        # 基于AI分析
        if ai_analysis:
            recommendations.extend(ai_analysis.recommendations[:3])  # 取前3个建议
        
        # 去重和限制数量
        unique_recommendations = list(set(recommendations))
        return unique_recommendations[:5]  # 最多5个建议
    
    def _assess_code_quality(self, code: str) -> Dict[str, float]:
        """评估代码质量"""
        lines = code.split('\n')
        total_lines = len(lines)
        
        # 可读性
        readability = 100.0
        long_lines = len([line for line in lines if len(line.strip()) > 80])
        readability -= (long_lines / total_lines) * 50
        
        # 效率（简化评估）
        efficiency = 80.0  # 基础分
        if "import" in code:
            efficiency += 10
        if any(word in code.lower() for word in ["optimize", "efficient"]):
            efficiency += 10
        
        # 可维护性
        maintainability = 70.0
        if "def " in code:
            maintainability += 15
        if "#" in code:
            maintainability += 15
        
        # 创新性
        innovation = 60.0
        unique_constructs = len(set(code.split()))
        innovation += min(unique_constructs / 10, 40)
        
        return {
            "readability": max(0, min(100, readability)),
            "efficiency": max(0, min(100, efficiency)),
            "maintainability": max(0, min(100, maintainability)),
            "innovation": max(0, min(100, innovation))
        }

# 全局评估引擎实例
_assessment_engine = None

def get_thinking_engine() -> ThinkingAssessmentEngine:
    """获取思维评估引擎实例"""
    global _assessment_engine
    if _assessment_engine is None:
        _assessment_engine = ThinkingAssessmentEngine()
    return _assessment_engine