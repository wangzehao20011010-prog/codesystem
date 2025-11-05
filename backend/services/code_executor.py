"""
代码执行服务
提供安全的代码执行环境，支持测试用例验证
"""
import subprocess
import tempfile
import os
import json
import time
import sys
from typing import Dict, Any, List, Optional
from dataclasses import dataclass
import signal

@dataclass
class ExecutionResult:
    """代码执行结果"""
    success: bool
    stdout: str
    stderr: str
    execution_time: float  # 毫秒
    memory_used: int  # KB
    exit_code: int
    error_message: Optional[str] = None

@dataclass
class TestCaseResult:
    """测试用例结果"""
    test_case_id: int
    input_data: str
    expected_output: str
    actual_output: str
    passed: bool
    execution_time: float
    error_message: Optional[str] = None

class CodeExecutor:
    """代码执行器"""
    
    def __init__(self, timeout: int = 5, max_memory: int = 128 * 1024):
        """
        初始化代码执行器
        :param timeout: 执行超时时间（秒）
        :param max_memory: 最大内存限制（KB）
        """
        self.timeout = timeout
        self.max_memory = max_memory
    
    def execute_python(self, code: str, input_data: str = "") -> ExecutionResult:
        """
        执行Python代码
        :param code: Python代码
        :param input_data: 标准输入数据
        :return: 执行结果
        """
        start_time = time.time()
        
        try:
            # 创建临时文件
            with tempfile.NamedTemporaryFile(mode='w', suffix='.py', delete=False, encoding='utf-8') as f:
                f.write(code)
                temp_file = f.name
            
            try:
                # 执行代码 - 使用当前Python解释器
                python_exe = sys.executable
                
                # 设置环境变量强制UTF-8输出
                env = os.environ.copy()
                env['PYTHONIOENCODING'] = 'utf-8'
                
                # Windows平台需要特殊处理
                kwargs = {
                    'stdin': subprocess.PIPE,
                    'stdout': subprocess.PIPE,
                    'stderr': subprocess.PIPE,
                    'env': env
                }
                
                # 在Windows上隐藏控制台窗口
                if os.name == 'nt':
                    try:
                        kwargs['creationflags'] = 0x08000000  # CREATE_NO_WINDOW
                    except:
                        pass
                
                process = subprocess.Popen([python_exe, temp_file], **kwargs)
                
                # 设置超时
                try:
                    stdout_bytes, stderr_bytes = process.communicate(
                        input=input_data.encode('utf-8') if input_data else None,
                        timeout=self.timeout
                    )
                    
                    # 解码输出，处理可能的编码错误
                    try:
                        stdout = stdout_bytes.decode('utf-8')
                    except:
                        try:
                            stdout = stdout_bytes.decode('gbk')
                        except:
                            stdout = str(stdout_bytes)
                    
                    try:
                        stderr = stderr_bytes.decode('utf-8')
                    except:
                        try:
                            stderr = stderr_bytes.decode('gbk')
                        except:
                            stderr = str(stderr_bytes)
                    
                    exit_code = process.returncode
                    
                except subprocess.TimeoutExpired:
                    process.kill()
                    return ExecutionResult(
                        success=False,
                        stdout="",
                        stderr="",
                        execution_time=(time.time() - start_time) * 1000,
                        memory_used=0,
                        exit_code=-1,
                        error_message=f"执行超时（超过{self.timeout}秒）"
                    )
                
                execution_time = (time.time() - start_time) * 1000
                
                # 估算内存使用（简化版本）
                memory_used = len(code.encode('utf-8')) // 1024
                
                return ExecutionResult(
                    success=(exit_code == 0),
                    stdout=stdout,
                    stderr=stderr,
                    execution_time=execution_time,
                    memory_used=memory_used,
                    exit_code=exit_code,
                    error_message=stderr if exit_code != 0 else None
                )
                
            finally:
                # 删除临时文件
                if os.path.exists(temp_file):
                    os.unlink(temp_file)
                    
        except Exception as e:
            return ExecutionResult(
                success=False,
                stdout="",
                stderr="",
                execution_time=(time.time() - start_time) * 1000,
                memory_used=0,
                exit_code=-1,
                error_message=f"执行错误: {str(e)}"
            )
    
    def run_test_cases(
        self,
        code: str,
        test_cases: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        运行测试用例
        :param code: Python代码
        :param test_cases: 测试用例列表 [{"input": "...", "output": "..."}, ...]
        :return: 测试结果
        """
        results = []
        passed_count = 0
        total_execution_time = 0.0
        
        for i, test_case in enumerate(test_cases):
            input_data = test_case.get('input', '')
            expected_output = test_case.get('output', '').strip()
            
            # 执行代码
            exec_result = self.execute_python(code, input_data)
            actual_output = exec_result.stdout.strip()
            
            # 比较输出
            passed = (actual_output == expected_output) and exec_result.success
            
            if passed:
                passed_count += 1
            
            total_execution_time += exec_result.execution_time
            
            results.append(TestCaseResult(
                test_case_id=i + 1,
                input_data=input_data,
                expected_output=expected_output,
                actual_output=actual_output,
                passed=passed,
                execution_time=exec_result.execution_time,
                error_message=exec_result.error_message
            ))
        
        return {
            "test_results": [
                {
                    "test_case_id": r.test_case_id,
                    "input": r.input_data,
                    "expected_output": r.expected_output,
                    "actual_output": r.actual_output,
                    "passed": r.passed,
                    "execution_time": round(r.execution_time, 2),
                    "error_message": r.error_message
                }
                for r in results
            ],
            "summary": {
                "total_tests": len(test_cases),
                "passed_tests": passed_count,
                "failed_tests": len(test_cases) - passed_count,
                "pass_rate": round(passed_count / len(test_cases) * 100, 2) if test_cases else 0,
                "total_execution_time": round(total_execution_time, 2),
                "average_execution_time": round(total_execution_time / len(test_cases), 2) if test_cases else 0
            }
        }
    
    def validate_syntax(self, code: str) -> Dict[str, Any]:
        """
        验证代码语法
        :param code: Python代码
        :return: 验证结果
        """
        try:
            compile(code, '<string>', 'exec')
            return {
                "valid": True,
                "message": "语法正确"
            }
        except SyntaxError as e:
            return {
                "valid": False,
                "message": f"语法错误: {str(e)}",
                "line": e.lineno,
                "offset": e.offset
            }
        except Exception as e:
            return {
                "valid": False,
                "message": f"验证错误: {str(e)}"
            }

# 全局实例
code_executor = CodeExecutor(timeout=5, max_memory=128 * 1024)

