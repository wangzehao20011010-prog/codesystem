"""
代码执行API
提供代码运行、测试用例验证等功能
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional, Dict, Any

from database.connection import get_db
from models.user import User
from models.problem import Problem
from api.auth import get_current_user
from services.code_executor import code_executor

router = APIRouter()

# 请求模型
class CodeExecutionRequest(BaseModel):
    code: str
    input_data: Optional[str] = ""

class TestCasesRequest(BaseModel):
    problem_id: int
    code: str

class SyntaxCheckRequest(BaseModel):
    code: str

# 响应模型
class ExecutionResponse(BaseModel):
    success: bool
    stdout: str
    stderr: str
    execution_time: float
    memory_used: int
    exit_code: int
    error_message: Optional[str] = None

class TestCasesResponse(BaseModel):
    test_results: List[Dict[str, Any]]
    summary: Dict[str, Any]

# API端点
@router.post("/run", response_model=ExecutionResponse)
async def run_code(
    request: CodeExecutionRequest,
    current_user: User = Depends(get_current_user)
):
    """
    运行代码
    """
    try:
        result = code_executor.execute_python(request.code, request.input_data)
        
        return ExecutionResponse(
            success=result.success,
            stdout=result.stdout,
            stderr=result.stderr,
            execution_time=round(result.execution_time, 2),
            memory_used=result.memory_used,
            exit_code=result.exit_code,
            error_message=result.error_message
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"代码执行失败: {str(e)}")

@router.post("/test", response_model=TestCasesResponse)
async def test_code(
    request: TestCasesRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    使用题目的测试用例测试代码
    """
    try:
        # 获取题目
        problem = db.query(Problem).filter(Problem.id == request.problem_id).first()
        if not problem:
            raise HTTPException(status_code=404, detail="题目不存在")
        
        # 获取测试用例
        test_cases = problem.test_cases or []
        if not test_cases:
            raise HTTPException(status_code=400, detail="该题目没有测试用例")
        
        # 运行测试
        result = code_executor.run_test_cases(request.code, test_cases)
        
        return TestCasesResponse(
            test_results=result["test_results"],
            summary=result["summary"]
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"测试失败: {str(e)}")

@router.post("/syntax-check")
async def check_syntax(
    request: SyntaxCheckRequest,
    current_user: User = Depends(get_current_user)
):
    """
    检查代码语法
    """
    try:
        result = code_executor.validate_syntax(request.code)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"语法检查失败: {str(e)}")

@router.get("/sample/{problem_id}")
async def run_sample_tests(
    problem_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    使用示例输入测试代码（快速验证）
    """
    try:
        problem = db.query(Problem).filter(Problem.id == problem_id).first()
        if not problem:
            raise HTTPException(status_code=404, detail="题目不存在")
        
        if not problem.sample_input or not problem.sample_output:
            raise HTTPException(status_code=400, detail="该题目没有示例")
        
        return {
            "sample_input": problem.sample_input,
            "sample_output": problem.sample_output
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取示例失败: {str(e)}")



