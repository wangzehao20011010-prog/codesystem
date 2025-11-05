# pyright: reportMissingImports=false
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc
from pydantic import BaseModel
from datetime import datetime, timedelta

from database.connection import get_db
from api.auth import get_current_user
from models.user import User, UserProfile
from models.assessment import ThinkingAssessment, UserThinkingProgress
from models.problem import Problem
from models.submission import Submission

router = APIRouter()

# 响应模型
class StudentInfo(BaseModel):
    id: int
    username: str
    full_name: Optional[str]
    email: str
    total_problems_solved: int
    average_score: float
    thinking_level: str
    last_active: Optional[datetime]
    
    class Config:
        from_attributes = True

class StudentDetail(StudentInfo):
    total_submissions: int
    streak_days: int
    recent_assessments: List[Dict[str, Any]]
    dimension_scores: Dict[str, Any]

class ClassOverview(BaseModel):
    total_students: int
    active_students: int
    total_problems: int
    total_assessments: int
    average_score: float
    top_performers: List[Dict[str, Any]]
    recent_activities: List[Dict[str, Any]]

class TeacherDashboard(BaseModel):
    overview: ClassOverview
    students: List[StudentInfo]
    problem_stats: Dict[str, Any]
    trending: Dict[str, Any]

# 权限检查辅助函数
def check_teacher_permission(user: User):
    """检查用户是否为教师"""
    if user.role not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="需要教师权限")

# 教师仪表盘
@router.get("/dashboard", response_model=TeacherDashboard)
async def get_teacher_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取教师仪表盘数据"""
    check_teacher_permission(current_user)
    try:
        # 统计所有学生
        students = db.query(User).filter(User.role == "student").all()
        total_students = len(students)
        
        # 统计活跃学生（最近7天有活动）
        week_ago = datetime.now() - timedelta(days=7)
        active_students = db.query(User).filter(
            and_(
                User.role == "student",
                User.last_login >= week_ago
            )
        ).count()
        
        # 统计题目和评估
        total_problems = db.query(Problem).filter(Problem.is_active == True).count()
        total_assessments = db.query(ThinkingAssessment).count()
        
        # 计算平均分
        assessments = db.query(ThinkingAssessment).all()
        average_score = sum(a.overall_score for a in assessments) / len(assessments) if assessments else 0
        
        # Top学生
        top_performers = []
        for student in students[:5]:  # 取前5名
            profile = db.query(UserProfile).filter(UserProfile.user_id == student.id).first()
            if profile:
                top_performers.append({
                    "id": student.id,
                    "username": student.username,
                    "full_name": student.full_name,
                    "email": student.email,
                    "average_score": profile.average_score,
                    "problems_solved": profile.total_problems_solved
                })
        
        top_performers.sort(key=lambda x: x['average_score'], reverse=True)
        top_performers = top_performers[:5]
        
        # 最近活动
        recent_assessments = db.query(ThinkingAssessment)\
            .order_by(desc(ThinkingAssessment.created_at))\
            .limit(10)\
            .all()
        
        recent_activities = []
        for assessment in recent_assessments:
            user = db.query(User).filter(User.id == assessment.user_id).first()
            if user:
                recent_activities.append({
                    "user": user.username,
                    "full_name": user.full_name,
                    "problem_id": assessment.problem_id,
                    "score": assessment.overall_score,
                    "time": assessment.created_at.isoformat() if assessment.created_at else None
                })
        
        # 学生列表
        student_list = []
        for student in students[:20]:  # 限制返回数量
            profile = db.query(UserProfile).filter(UserProfile.user_id == student.id).first()
            progress = db.query(UserThinkingProgress).filter(
                UserThinkingProgress.user_id == student.id
            ).first()
            
            student_list.append(StudentInfo(
                id=student.id,
                username=student.username,
                full_name=student.full_name,
                email=student.email,
                total_problems_solved=profile.total_problems_solved if profile else 0,
                average_score=profile.average_score if profile else 0,
                thinking_level=progress.thinking_level if progress else "beginner",
                last_active=student.last_login
            ))
        
        # 题目统计
        problems = db.query(Problem).filter(Problem.is_active == True).all()
        problem_stats = {
            "total": len(problems),
            "easy": len([p for p in problems if p.difficulty.value == "easy"]),
            "medium": len([p for p in problems if p.difficulty.value == "medium"]),
            "hard": len([p for p in problems if p.difficulty.value == "hard"]),
            "by_type": {}
        }
        
        for problem in problems:
            ptype = problem.problem_type.value
            problem_stats["by_type"][ptype] = problem_stats["by_type"].get(ptype, 0) + 1
        
        # 趋势数据
        trending = {
            "assessments_this_week": db.query(ThinkingAssessment).filter(
                ThinkingAssessment.created_at >= week_ago
            ).count(),
            "new_students_this_week": db.query(User).filter(
                and_(
                    User.role == "student",
                    User.created_at >= week_ago
                )
            ).count(),
            "average_score_trend": "improving"  # 简化处理
        }
        
        return TeacherDashboard(
            overview=ClassOverview(
                total_students=total_students,
                active_students=active_students,
                total_problems=total_problems,
                total_assessments=total_assessments,
                average_score=round(average_score, 1),
                top_performers=top_performers,
                recent_activities=recent_activities
            ),
            students=student_list,
            problem_stats=problem_stats,
            trending=trending
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取教师仪表盘失败: {str(e)}")

# 获取所有学生列表
@router.get("/students", response_model=List[StudentInfo])
async def get_all_students(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取学生列表"""
    check_teacher_permission(current_user)
    try:
        query = db.query(User).filter(User.role == "student")
        
        if search:
            query = query.filter(
                or_(
                    User.username.contains(search),
                    User.full_name.contains(search),
                    User.email.contains(search)
                )
            )
        
        total = query.count()
        offset = (page - 1) * limit
        students = query.offset(offset).limit(limit).all()
        
        result = []
        for student in students:
            profile = db.query(UserProfile).filter(UserProfile.user_id == student.id).first()
            progress = db.query(UserThinkingProgress).filter(
                UserThinkingProgress.user_id == student.id
            ).first()
            
            result.append(StudentInfo(
                id=student.id,
                username=student.username,
                full_name=student.full_name,
                email=student.email,
                total_problems_solved=profile.total_problems_solved if profile else 0,
                average_score=profile.average_score if profile else 0,
                thinking_level=progress.thinking_level if progress else "beginner",
                last_active=student.last_login
            ))
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取学生列表失败: {str(e)}")

# 获取学生进度对比 - 必须在 /students/{student_id} 之前定义！
@router.get("/students/compare")
async def compare_students(
    student_ids: str = Query(..., description="逗号分隔的学生ID"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """对比多个学生的进度"""
    check_teacher_permission(current_user)
    try:
        ids = [int(id.strip()) for id in student_ids.split(",")]
        
        comparison = []
        for student_id in ids:
            student = db.query(User).filter(User.id == student_id).first()
            if not student:
                continue
            
            profile = db.query(UserProfile).filter(UserProfile.user_id == student_id).first()
            
            # 获取所有评估记录，计算实际的维度分数
            assessments = db.query(ThinkingAssessment).filter(
                ThinkingAssessment.user_id == student_id
            ).all()
            
            # 计算维度平均分
            dimensions = {
                "problem_abstraction": 0,
                "algorithm_selection": 0,
                "model_interpretation": 0,
                "ethical_reasoning": 0
            }
            
            if assessments:
                dimensions = {
                    "problem_abstraction": round(sum(a.problem_abstraction_score for a in assessments) / len(assessments), 1),
                    "algorithm_selection": round(sum(a.algorithm_selection_score for a in assessments) / len(assessments), 1),
                    "model_interpretation": round(sum(a.model_interpretation_score for a in assessments) / len(assessments), 1),
                    "ethical_reasoning": round(sum(a.ethical_reasoning_score for a in assessments) / len(assessments), 1)
                }
            
            # 根据平均分确定思维等级
            avg_score = float(profile.average_score) if profile and profile.average_score else 0.0
            thinking_level = "beginner"
            if avg_score >= 80:
                thinking_level = "expert"
            elif avg_score >= 65:
                thinking_level = "advanced"
            elif avg_score >= 50:
                thinking_level = "intermediate"
            
            comparison.append({
                "id": student.id,
                "username": student.username or "",
                "full_name": student.full_name or student.username or "未知用户",
                "average_score": avg_score,
                "problems_solved": profile.total_problems_solved if profile else 0,
                "thinking_level": thinking_level,
                "dimensions": dimensions
            })
        
        return {
            "students": comparison,
            "count": len(comparison)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"学生对比失败: {str(e)}")

# 获取单个学生详情
@router.get("/students/{student_id}", response_model=StudentDetail)
async def get_student_detail(
    student_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取学生详细信息"""
    check_teacher_permission(current_user)
    try:
        student = db.query(User).filter(
            and_(User.id == student_id, User.role == "student")
        ).first()
        
        if not student:
            raise HTTPException(status_code=404, detail="学生不存在")
        
        profile = db.query(UserProfile).filter(UserProfile.user_id == student_id).first()
        progress = db.query(UserThinkingProgress).filter(
            UserThinkingProgress.user_id == student_id
        ).first()
        
        # 获取所有评估记录
        all_assessments = db.query(ThinkingAssessment).filter(
            ThinkingAssessment.user_id == student_id
        ).order_by(desc(ThinkingAssessment.created_at)).all()
        
        # 最近评估（最近10条）
        recent_assessments = []
        for assessment in all_assessments[:10]:
            problem = db.query(Problem).filter(Problem.id == assessment.problem_id).first()
            recent_assessments.append({
                "id": assessment.id,
                "problem_id": assessment.problem_id,
                "problem_title": problem.title if problem else f"题目 #{assessment.problem_id}",
                "overall_score": assessment.overall_score,
                "created_at": assessment.created_at.isoformat() if assessment.created_at else None
            })
        
        # 从实际评估记录计算维度得分（使用平均值）
        dimension_scores = {
            "problem_abstraction": 0,
            "algorithm_selection": 0,
            "model_interpretation": 0,
            "ethical_reasoning": 0
        }
        
        if all_assessments:
            pa_scores = [a.problem_abstraction_score for a in all_assessments]
            as_scores = [a.algorithm_selection_score for a in all_assessments]
            mi_scores = [a.model_interpretation_score for a in all_assessments]
            er_scores = [a.ethical_reasoning_score for a in all_assessments]
            
            dimension_scores = {
                "problem_abstraction": round(sum(pa_scores) / len(pa_scores), 1),
                "algorithm_selection": round(sum(as_scores) / len(as_scores), 1),
                "model_interpretation": round(sum(mi_scores) / len(mi_scores), 1),
                "ethical_reasoning": round(sum(er_scores) / len(er_scores), 1)
            }
        
        # 确定思维等级
        thinking_level = "beginner"
        if profile and profile.average_score:
            if profile.average_score >= 80:
                thinking_level = "expert"
            elif profile.average_score >= 65:
                thinking_level = "advanced"
            elif profile.average_score >= 50:
                thinking_level = "intermediate"
        
        return StudentDetail(
            id=student.id,
            username=student.username,
            full_name=student.full_name,
            email=student.email,
            total_problems_solved=profile.total_problems_solved if profile else 0,
            total_submissions=profile.total_submissions if profile else 0,
            average_score=float(profile.average_score) if profile and profile.average_score else 0.0,
            streak_days=profile.streak_days if profile else 0,
            thinking_level=thinking_level,
            last_active=student.last_login,
            recent_assessments=recent_assessments,
            dimension_scores=dimension_scores
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取学生详情失败: {str(e)}")

# 获取班级分析
@router.get("/class-analysis")
async def get_class_analysis(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取班级整体分析"""
    check_teacher_permission(current_user)
    try:
        students = db.query(User).filter(User.role == "student").all()
        
        # 能力分布
        ability_distribution = {
            "beginner": 0,
            "intermediate": 0,
            "advanced": 0,
            "expert": 0
        }
        
        for student in students:
            progress = db.query(UserThinkingProgress).filter(
                UserThinkingProgress.user_id == student.id
            ).first()
            level = progress.thinking_level if progress else "beginner"
            ability_distribution[level] = ability_distribution.get(level, 0) + 1
        
        # 维度平均分
        all_progress = db.query(UserThinkingProgress).all()
        dimension_averages = {
            "problem_abstraction": 0,
            "algorithm_selection": 0,
            "model_interpretation": 0,
            "ethical_reasoning": 0
        }
        
        if all_progress:
            for dim in dimension_averages.keys():
                scores = [getattr(p, f"{dim}_score") for p in all_progress]
                dimension_averages[dim] = round(sum(scores) / len(scores), 1)
        
        # 题目完成情况
        problem_completion = {}
        problems = db.query(Problem).filter(Problem.is_active == True).all()
        for problem in problems:
            assessments_count = db.query(ThinkingAssessment).filter(
                ThinkingAssessment.problem_id == problem.id
            ).count()
            problem_completion[problem.title] = assessments_count
        
        return {
            "total_students": len(students),
            "ability_distribution": ability_distribution,
            "dimension_averages": dimension_averages,
            "problem_completion": problem_completion,
            "engagement_rate": round(len([s for s in students if s.last_login]) / len(students) * 100, 1) if students else 0
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取班级分析失败: {str(e)}")

# 获取学生成长数据
@router.get("/students/{student_id}/growth")
async def get_student_growth(
    student_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取学生学习成长数据"""
    check_teacher_permission(current_user)
    try:
        # 获取所有评估记录
        assessments = db.query(ThinkingAssessment).filter(
            ThinkingAssessment.user_id == student_id
        ).order_by(ThinkingAssessment.created_at).all()
        
        if not assessments:
            return {
                "timestamps": [],
                "overall_scores": [],
                "dimension_scores": {
                    "problem_abstraction": [],
                    "algorithm_selection": [],
                    "model_interpretation": [],
                    "ethical_reasoning": []
                }
            }
        
        timestamps = []
        overall_scores = []
        pa_scores = []
        as_scores = []
        mi_scores = []
        er_scores = []
        
        for assessment in assessments:
            timestamps.append(assessment.created_at.isoformat() if assessment.created_at else "")
            overall_scores.append(round(assessment.overall_score, 1))
            pa_scores.append(round(assessment.problem_abstraction_score, 1))
            as_scores.append(round(assessment.algorithm_selection_score, 1))
            mi_scores.append(round(assessment.model_interpretation_score, 1))
            er_scores.append(round(assessment.ethical_reasoning_score, 1))
        
        return {
            "timestamps": timestamps,
            "overall_scores": overall_scores,
            "dimension_scores": {
                "problem_abstraction": pa_scores,
                "algorithm_selection": as_scores,
                "model_interpretation": mi_scores,
                "ethical_reasoning": er_scores
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取成长数据失败: {str(e)}")

# 获取学生雷达图数据
@router.get("/students/{student_id}/radar")
async def get_student_radar(
    student_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取学生思维能力雷达图数据"""
    check_teacher_permission(current_user)
    try:
        # 获取所有评估记录
        assessments = db.query(ThinkingAssessment).filter(
            ThinkingAssessment.user_id == student_id
        ).all()
        
        if not assessments:
            return {
                "dimensions": ["问题抽象", "算法选择", "模型解释", "伦理思辨"],
                "scores": [0, 0, 0, 0]
            }
        
        # 计算平均分
        avg_pa = round(sum(a.problem_abstraction_score for a in assessments) / len(assessments), 1)
        avg_as = round(sum(a.algorithm_selection_score for a in assessments) / len(assessments), 1)
        avg_mi = round(sum(a.model_interpretation_score for a in assessments) / len(assessments), 1)
        avg_er = round(sum(a.ethical_reasoning_score for a in assessments) / len(assessments), 1)
        
        return {
            "dimensions": ["问题抽象", "算法选择", "模型解释", "伦理思辨"],
            "scores": [avg_pa, avg_as, avg_mi, avg_er]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取雷达图数据失败: {str(e)}")

