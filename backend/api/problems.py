from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime

from database.connection import get_db
from models.problem import Problem, DifficultyLevel, ThinkingFocus, ProblemType
from models.user import User
from api.auth import get_current_user

router = APIRouter()

# 请求和响应模型
class ProblemBase(BaseModel):
    title: str
    description: str
    problem_type: str = "coding"
    difficulty: str = "medium"
    thinking_focus: str = "comprehensive"
    problem_statement: str
    input_format: Optional[str] = None
    output_format: Optional[str] = None
    constraints: Optional[str] = None
    sample_input: Optional[str] = None
    sample_output: Optional[str] = None
    explanation: Optional[str] = None
    test_cases: Optional[List[dict]] = []
    assessment_criteria: Optional[dict] = {}
    expected_approaches: Optional[List[str]] = []
    starter_code: Optional[str] = None
    solution_code: Optional[str] = None
    tags: Optional[List[str]] = []
    category: Optional[str] = None
    subcategory: Optional[str] = None
    hints: Optional[List[str]] = []
    learning_objectives: Optional[List[str]] = []
    prerequisites: Optional[List[str]] = []
    related_topics: Optional[List[str]] = []
    is_active: bool = True
    is_featured: bool = False

class ProblemCreate(ProblemBase):
    pass

class ProblemUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    problem_type: Optional[str] = None
    difficulty: Optional[str] = None
    thinking_focus: Optional[str] = None
    problem_statement: Optional[str] = None
    input_format: Optional[str] = None
    output_format: Optional[str] = None
    constraints: Optional[str] = None
    sample_input: Optional[str] = None
    sample_output: Optional[str] = None
    explanation: Optional[str] = None
    test_cases: Optional[List[dict]] = None
    assessment_criteria: Optional[dict] = None
    expected_approaches: Optional[List[str]] = None
    starter_code: Optional[str] = None
    solution_code: Optional[str] = None
    tags: Optional[List[str]] = None
    category: Optional[str] = None
    subcategory: Optional[str] = None
    hints: Optional[List[str]] = None
    learning_objectives: Optional[List[str]] = None
    prerequisites: Optional[List[str]] = None
    related_topics: Optional[List[str]] = None
    is_active: Optional[bool] = None
    is_featured: Optional[bool] = None

class ProblemResponse(ProblemBase):
    id: int
    author_id: int
    times_solved: int
    times_attempted: int
    average_score: float
    success_rate: float
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

class ProblemListResponse(BaseModel):
    total: int
    page: int
    limit: int
    problems: List[ProblemResponse]

# 获取题目列表
@router.get("", response_model=ProblemListResponse)
async def get_problems(
    difficulty: Optional[str] = Query(None, description="题目难度: easy, medium, hard"),
    thinking_focus: Optional[str] = Query(None, description="思维重点"),
    problem_type: Optional[str] = Query(None, description="题目类型"),
    category: Optional[str] = Query(None, description="题目分类"),
    is_active: bool = Query(True, description="是否激活"),
    is_featured: Optional[bool] = Query(None, description="是否精选"),
    search: Optional[str] = Query(None, description="搜索关键词"),
    page: int = Query(1, ge=1, description="页码"),
    limit: int = Query(20, ge=1, le=100, description="每页数量"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取题目列表（支持筛选和分页）"""
    
    # 构建查询
    query = db.query(Problem)
    
    # 应用筛选条件
    if is_active is not None:
        query = query.filter(Problem.is_active == is_active)
    
    if difficulty:
        query = query.filter(Problem.difficulty == difficulty)
    
    if thinking_focus:
        query = query.filter(Problem.thinking_focus == thinking_focus)
    
    if problem_type:
        query = query.filter(Problem.problem_type == problem_type)
    
    if category:
        query = query.filter(Problem.category == category)
    
    if is_featured is not None:
        query = query.filter(Problem.is_featured == is_featured)
    
    if search:
        query = query.filter(
            or_(
                Problem.title.contains(search),
                Problem.description.contains(search),
                Problem.problem_statement.contains(search)
            )
        )
    
    # 获取总数
    total = query.count()
    
    # 分页
    offset = (page - 1) * limit
    problems = query.order_by(Problem.created_at.desc()).offset(offset).limit(limit).all()
    
    return {
        "total": total,
        "page": page,
        "limit": limit,
        "problems": problems
    }

# 获取单个题目
@router.get("/{problem_id}", response_model=ProblemResponse)
async def get_problem(
    problem_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取单个题目详情"""
    
    problem = db.query(Problem).filter(Problem.id == problem_id).first()
    
    if not problem:
        raise HTTPException(status_code=404, detail="题目不存在")
    
    if not problem.is_active and current_user.role != "teacher":
        raise HTTPException(status_code=403, detail="此题目未激活")
    
    return problem

# 创建题目（仅教师）
@router.post("", response_model=ProblemResponse)
async def create_problem(
    problem_data: ProblemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """创建新题目（仅教师可用）"""
    
    # 检查权限
    if current_user.role != "teacher":
        raise HTTPException(status_code=403, detail="只有教师可以创建题目")
    
    # 创建题目
    problem = Problem(
        **problem_data.model_dump(),
        author_id=current_user.id
    )
    
    db.add(problem)
    db.commit()
    db.refresh(problem)
    
    return problem

# 更新题目（仅教师）
@router.put("/{problem_id}", response_model=ProblemResponse)
async def update_problem(
    problem_id: int,
    problem_data: ProblemUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """更新题目（仅教师可用）"""
    
    # 检查权限
    if current_user.role != "teacher":
        raise HTTPException(status_code=403, detail="只有教师可以更新题目")
    
    # 查找题目
    problem = db.query(Problem).filter(Problem.id == problem_id).first()
    
    if not problem:
        raise HTTPException(status_code=404, detail="题目不存在")
    
    # 更新题目
    update_data = problem_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(problem, key, value)
    
    db.commit()
    db.refresh(problem)
    
    return problem

# 删除题目（仅教师）
@router.delete("/{problem_id}")
async def delete_problem(
    problem_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """删除题目（仅教师可用）"""
    
    # 检查权限
    if current_user.role != "teacher":
        raise HTTPException(status_code=403, detail="只有教师可以删除题目")
    
    # 查找题目
    problem = db.query(Problem).filter(Problem.id == problem_id).first()
    
    if not problem:
        raise HTTPException(status_code=404, detail="题目不存在")
    
    # 软删除：设置为非激活状态
    problem.is_active = False
    db.commit()
    
    return {"message": "题目已删除", "problem_id": problem_id}

# 获取随机题目
@router.get("/random/one", response_model=ProblemResponse)
async def get_random_problem(
    difficulty: Optional[str] = Query(None, description="题目难度"),
    thinking_focus: Optional[str] = Query(None, description="思维重点"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取一个随机题目"""
    
    from sqlalchemy.sql import func
    
    # 构建查询
    query = db.query(Problem).filter(Problem.is_active == True)
    
    if difficulty:
        query = query.filter(Problem.difficulty == difficulty)
    
    if thinking_focus:
        query = query.filter(Problem.thinking_focus == thinking_focus)
    
    # 获取随机题目
    problem = query.order_by(func.random()).first()
    
    if not problem:
        raise HTTPException(status_code=404, detail="没有找到符合条件的题目")
    
    return problem

# 获取题目统计信息
@router.get("/{problem_id}/stats")
async def get_problem_stats(
    problem_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取题目统计信息"""
    
    problem = db.query(Problem).filter(Problem.id == problem_id).first()
    
    if not problem:
        raise HTTPException(status_code=404, detail="题目不存在")
    
    return {
        "problem_id": problem.id,
        "title": problem.title,
        "times_attempted": problem.times_attempted,
        "times_solved": problem.times_solved,
        "success_rate": problem.success_rate,
        "average_score": problem.average_score,
        "difficulty": problem.difficulty,
        "thinking_focus": problem.thinking_focus
    }






