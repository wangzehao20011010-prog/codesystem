# pyright: reportMissingImports=false
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException  # type: ignore
from sqlalchemy.orm import Session  # type: ignore
from database.connection import get_db
from api.auth import get_current_user
from models.user import User, UserProfile
from models.assessment import UserThinkingProgress
from models.problem import Problem, DifficultyLevel

router = APIRouter()

@router.get("/test")
async def test_endpoint():
    """测试端点 - 验证新路由是否加载"""
    return {"message": "Analytics router is working!", "timestamp": "2025-11-03"}

@router.get("/dashboard")
async def get_dashboard_data(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """返回学生仪表盘所需的聚合数据"""
    try:
        # 用户统计
        total_problems = db.query(Problem).filter(Problem.is_active == True).count()
        profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
        progress = db.query(UserThinkingProgress).filter(UserThinkingProgress.user_id == current_user.id).first()

        user_stats = {
            "totalProblems": total_problems,
            "solvedProblems": (profile.total_problems_solved if profile else 0),
            "averageScore": (profile.average_score if profile else 0),
            "streakDays": (profile.streak_days if profile else 0),
            "thinkingLevel": (progress.thinking_level if progress else "beginner")
        }

        # 推荐题目（根据用户偏好或随机挑选几道在库中活跃题目）
        problems: List[Problem] = (
            db.query(Problem)
            .filter(Problem.is_active == True)
            .order_by(Problem.times_solved.desc())
            .limit(5)
            .all()
        )

        def estimate_time(difficulty: DifficultyLevel) -> int:
            if difficulty == DifficultyLevel.EASY:
                return 15
            if difficulty == DifficultyLevel.MEDIUM:
                return 25
            return 40

        recommended = [
            {
                "id": p.id,
                "title": p.title,
                "difficulty": p.difficulty.value if hasattr(p.difficulty, "value") else str(p.difficulty),
                "thinkingFocus": p.thinking_focus.value if hasattr(p.thinking_focus, "value") else str(p.thinking_focus),
                "estimatedTime": estimate_time(p.difficulty),
            }
            for p in problems
        ]

        return {
            "userStats": user_stats,
            "recommendedProblems": recommended,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取仪表盘数据失败: {str(e)}")

@router.get("/growth")
async def get_growth_data(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取学习成长轨迹数据"""
    try:
        from models.assessment import ThinkingAssessment
        from datetime import datetime
        
        # 获取用户的所有评估记录
        assessments = (
            db.query(ThinkingAssessment)
            .filter(ThinkingAssessment.user_id == current_user.id)
            .order_by(ThinkingAssessment.created_at)
            .all()
        )
        
        if not assessments:
            # 返回空数据
            return {
                "data": [],
                "summary": {
                    "totalAssessments": 0,
                    "averageScore": 0,
                    "trend": "stable"
                }
            }
        
        # 构建成长数据
        growth_data = []
        for assessment in assessments:
            growth_data.append({
                "timestamp": assessment.created_at.isoformat() if assessment.created_at else datetime.now().isoformat(),
                "problemAbstraction": assessment.problem_abstraction_score,
                "algorithmSelection": assessment.algorithm_selection_score,
                "modelInterpretation": assessment.model_interpretation_score,
                "ethicalReasoning": assessment.ethical_reasoning_score,
                "overallScore": assessment.overall_score
            })
        
        # 计算趋势
        if len(assessments) >= 2:
            first_score = assessments[0].overall_score
            last_score = assessments[-1].overall_score
            if last_score > first_score + 5:
                trend = "improving"
            elif last_score < first_score - 5:
                trend = "declining"
            else:
                trend = "stable"
        else:
            trend = "insufficient_data"
        
        avg_score = sum(a.overall_score for a in assessments) / len(assessments)
        
        return {
            "data": growth_data,
            "summary": {
                "totalAssessments": len(assessments),
                "averageScore": round(avg_score, 1),
                "trend": trend,
                "latestScore": assessments[-1].overall_score if assessments else 0
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取成长数据失败: {str(e)}")

@router.get("/radar")
async def get_radar_data(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取思维雷达图数据"""
    try:
        progress = db.query(UserThinkingProgress).filter(
            UserThinkingProgress.user_id == current_user.id
        ).first()
        
        if not progress:
            # 返回默认数据
            return {
                "dimensions": [
                    {
                        "name": "问题抽象",
                        "score": 0,
                        "maxScore": 100,
                        "level": "beginner",
                        "feedback": "尚未开始练习",
                        "suggestions": ["开始练习编程题目"]
                    },
                    {
                        "name": "算法选择",
                        "score": 0,
                        "maxScore": 100,
                        "level": "beginner",
                        "feedback": "尚未开始练习",
                        "suggestions": ["学习基础算法"]
                    },
                    {
                        "name": "模型解释",
                        "score": 0,
                        "maxScore": 100,
                        "level": "beginner",
                        "feedback": "尚未开始练习",
                        "suggestions": ["提高代码可读性"]
                    },
                    {
                        "name": "伦理思辨",
                        "score": 0,
                        "maxScore": 100,
                        "level": "beginner",
                        "feedback": "尚未开始练习",
                        "suggestions": ["关注代码安全性"]
                    }
                ]
            }
        
        # 构建雷达图数据
        dimensions = [
            {
                "name": "问题抽象",
                "score": progress.problem_abstraction_score,
                "maxScore": 100,
                "level": progress.problem_abstraction_level or "beginner",
                "feedback": f"当前水平: {progress.problem_abstraction_level or 'beginner'}",
                "suggestions": ["继续练习问题分解能力"]
            },
            {
                "name": "算法选择",
                "score": progress.algorithm_selection_score,
                "maxScore": 100,
                "level": progress.algorithm_selection_level or "beginner",
                "feedback": f"当前水平: {progress.algorithm_selection_level or 'beginner'}",
                "suggestions": ["学习更多算法模式"]
            },
            {
                "name": "模型解释",
                "score": progress.model_interpretation_score,
                "maxScore": 100,
                "level": progress.model_interpretation_level or "beginner",
                "feedback": f"当前水平: {progress.model_interpretation_level or 'beginner'}",
                "suggestions": ["提高代码注释质量"]
            },
            {
                "name": "伦理思辨",
                "score": progress.ethical_reasoning_score,
                "maxScore": 100,
                "level": progress.ethical_reasoning_level or "beginner",
                "feedback": f"当前水平: {progress.ethical_reasoning_level or 'beginner'}",
                "suggestions": ["加强安全性考虑"]
            }
        ]
        
        return {
            "dimensions": dimensions,
            "overallLevel": progress.thinking_level,
            "totalScore": progress.overall_thinking_score
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取雷达图数据失败: {str(e)}")

@router.get("/class")
async def get_class_analytics(
    class_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """班级数据分析占位接口（可后续完善）"""
    return {
        "classId": class_id,
        "summary": {
            "students": 0,
            "averageScore": 0,
            "topPerformers": []
        }
    }

@router.get("/export")
async def export_analytics(format: str = "csv", current_user: User = Depends(get_current_user)):
    """数据导出占位接口（后续可返回文件）"""
    return {"message": "导出任务已创建", "format": format}