from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from pydantic import BaseModel
import asyncio

from database.connection import get_db
from models.assessment import ThinkingAssessment, UserThinkingProgress
from services.thinking_engine import get_thinking_engine, ThinkingAssessmentResult
from services.ai_integration import get_ai_service
from api.auth import get_current_user
from models.user import User

router = APIRouter()

# 请求和响应模型
class AssessmentRequest(BaseModel):
    code: str
    problem_id: int
    language: str = "python"

class AssessmentResponse(BaseModel):
    id: int
    user_id: int
    problem_id: int
    problem_title: Optional[str] = None
    overall_score: float
    timestamp: Optional[str] = None
    dimensions: List[Dict[str, Any]]
    ai_insights: Optional[Dict[str, Any]]
    recommendations: List[str]
    processing_time: float

class ProgressResponse(BaseModel):
    user_id: int
    overall_thinking_score: float
    thinking_level: str
    dimension_progress: Dict[str, Any]
    total_assessments: int
    improvement_rate: float
    recommended_focus_areas: List[str]

@router.post("/thinking", response_model=AssessmentResponse)
async def assess_thinking(
    request: AssessmentRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """评估学生的编程思维"""
    
    try:
        # 获取评估引擎
        engine = get_thinking_engine()
        
        # 构建问题上下文
        problem_context = {
            "problem_statement": f"编程问题 #{request.problem_id}",
            "expected_approaches": [
                "分析问题要求",
                "设计算法思路",
                "实现代码逻辑",
                "测试和验证"
            ],
            "assessment_criteria": {
                "problem_abstraction": 25,
                "algorithm_selection": 25,
                "model_interpretation": 25,
                "ethical_reasoning": 25
            }
        }
        
        # 执行思维评估
        result = await engine.assess_coding_thinking(request.code, problem_context)
        
        # 保存评估结果到数据库
        assessment = ThinkingAssessment(
            user_id=current_user.id,
            problem_id=request.problem_id,
            submission_id=0,  # 如果没有对应的提交记录，设为0
            overall_score=result.overall_score,
            overall_feedback=f"总体评估得分: {result.overall_score:.1f}",
            problem_abstraction_score=next((d.score for d in result.dimensions if d.dimension == "problem_abstraction"), 0),
            problem_abstraction_feedback=next((d.feedback for d in result.dimensions if d.dimension == "problem_abstraction"), ""),
            problem_abstraction_suggestions=next((d.suggestions for d in result.dimensions if d.dimension == "problem_abstraction"), []),
            algorithm_selection_score=next((d.score for d in result.dimensions if d.dimension == "algorithm_selection"), 0),
            algorithm_selection_feedback=next((d.feedback for d in result.dimensions if d.dimension == "algorithm_selection"), ""),
            algorithm_selection_suggestions=next((d.suggestions for d in result.dimensions if d.dimension == "algorithm_selection"), []),
            model_interpretation_score=next((d.score for d in result.dimensions if d.dimension == "model_interpretation"), 0),
            model_interpretation_feedback=next((d.feedback for d in result.dimensions if d.dimension == "model_interpretation"), ""),
            model_interpretation_suggestions=next((d.suggestions for d in result.dimensions if d.dimension == "model_interpretation"), []),
            ethical_reasoning_score=next((d.score for d in result.dimensions if d.dimension == "ethical_reasoning"), 0),
            ethical_reasoning_feedback=next((d.feedback for d in result.dimensions if d.dimension == "ethical_reasoning"), ""),
            ethical_reasoning_suggestions=next((d.suggestions for d in result.dimensions if d.dimension == "ethical_reasoning"), []),
            ai_analysis=result.ai_analysis.__dict__ if result.ai_analysis else {},
            thinking_process=result.ai_analysis.thinking_process if result.ai_analysis else "",
            strengths=result.ai_analysis.strengths if result.ai_analysis else [],
            weaknesses=result.ai_analysis.weaknesses if result.ai_analysis else [],
            recommendations=result.ai_analysis.recommendations if result.ai_analysis else [],
            code_readability=result.code_quality.get("readability", 0),
            code_efficiency=result.code_quality.get("efficiency", 0),
            code_maintainability=result.code_quality.get("maintainability", 0),
            code_innovation=result.code_quality.get("innovation", 0),
            ai_model_used="deepseek-ai/DeepSeek-V3.1-Terminus",
            processing_time=result.processing_time
        )
        
        db.add(assessment)
        db.commit()
        db.refresh(assessment)
        
        print(f"[评估] 评估记录已保存，ID: {assessment.id}, 用户: {current_user.id}, 总分: {assessment.overall_score}")
        
        # 同步更新用户思维进度和用户档案（确保数据立即可用）
        try:
            await update_user_thinking_progress(
                current_user.id,
                result,
                db
            )
            print(f"[成功] 用户进度更新完成")
        except Exception as update_error:
            print(f"[警告] 更新用户进度时出错: {str(update_error)}")
            # 继续返回结果，但记录错误
            import traceback
            traceback.print_exc()
        
        # 更新题目统计
        try:
            await update_problem_statistics(request.problem_id, db)
            print(f"[成功] 题目统计更新完成")
        except Exception as stats_error:
            print(f"[警告] 更新题目统计时出错: {str(stats_error)}")
            import traceback
            traceback.print_exc()
        
        # 构建响应
        dimensions = [
            {
                "dimension": d.dimension,
                "score": d.score,
                "max_score": d.max_score,
                "feedback": d.feedback,
                "suggestions": d.suggestions,
                "level": d.level
            }
            for d in result.dimensions
        ]
        
        # 获取题目标题
        from models.problem import Problem
        problem = db.query(Problem).filter(Problem.id == assessment.problem_id).first()
        problem_title = problem.title if problem else f"题目 #{assessment.problem_id}"
        
        return AssessmentResponse(
            id=assessment.id,
            user_id=assessment.user_id,
            problem_id=assessment.problem_id,
            problem_title=problem_title,
            overall_score=assessment.overall_score,
            timestamp=assessment.created_at.isoformat() if assessment.created_at else None,
            dimensions=dimensions,
            ai_insights=assessment.ai_analysis if assessment.ai_analysis else None,
            recommendations=result.recommendations,
            processing_time=result.processing_time
        )
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"评估过程出错: {str(e)}")

@router.get("/history", response_model=List[AssessmentResponse])
async def get_assessment_history(
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取用户的评估历史"""
    
    from models.problem import Problem
    
    assessments = db.query(ThinkingAssessment).filter(
        ThinkingAssessment.user_id == current_user.id
    ).order_by(ThinkingAssessment.created_at.desc()).limit(limit).all()
    
    result = []
    for assessment in assessments:
        dimensions = [
            {
                "dimension": "problem_abstraction",
                "score": assessment.problem_abstraction_score,
                "max_score": 100,
                "feedback": assessment.problem_abstraction_feedback,
                "suggestions": assessment.problem_abstraction_suggestions,
                "level": "intermediate"
            },
            {
                "dimension": "algorithm_selection",
                "score": assessment.algorithm_selection_score,
                "max_score": 100,
                "feedback": assessment.algorithm_selection_feedback,
                "suggestions": assessment.algorithm_selection_suggestions,
                "level": "intermediate"
            },
            {
                "dimension": "model_interpretation",
                "score": assessment.model_interpretation_score,
                "max_score": 100,
                "feedback": assessment.model_interpretation_feedback,
                "suggestions": assessment.model_interpretation_suggestions,
                "level": "intermediate"
            },
            {
                "dimension": "ethical_reasoning",
                "score": assessment.ethical_reasoning_score,
                "max_score": 100,
                "feedback": assessment.ethical_reasoning_feedback,
                "suggestions": assessment.ethical_reasoning_suggestions,
                "level": "intermediate"
            }
        ]
        
        # 获取题目标题
        problem = db.query(Problem).filter(Problem.id == assessment.problem_id).first()
        problem_title = problem.title if problem else f"题目 #{assessment.problem_id}"
        
        result.append(AssessmentResponse(
            id=assessment.id,
            user_id=assessment.user_id,
            problem_id=assessment.problem_id,
            problem_title=problem_title,
            overall_score=assessment.overall_score,
            timestamp=assessment.created_at.isoformat() if assessment.created_at else None,
            dimensions=dimensions,
            ai_insights=assessment.ai_analysis,
            recommendations=assessment.recommendations,
            processing_time=assessment.processing_time
        ))
    
    return result

@router.get("/progress", response_model=ProgressResponse)
async def get_thinking_progress(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取用户的思维学习进度"""
    
    progress = db.query(UserThinkingProgress).filter(
        UserThinkingProgress.user_id == current_user.id
    ).first()
    
    if not progress:
        # 创建新的进度记录
        progress = UserThinkingProgress(user_id=current_user.id)
        db.add(progress)
        db.commit()
        db.refresh(progress)
    
    dimension_progress = {
        "problem_abstraction": {
            "level": progress.problem_abstraction_level,
            "score": progress.problem_abstraction_score,
            "history": progress.problem_abstraction_history
        },
        "algorithm_selection": {
            "level": progress.algorithm_selection_level,
            "score": progress.algorithm_selection_score,
            "history": progress.algorithm_selection_history
        },
        "model_interpretation": {
            "level": progress.model_interpretation_level,
            "score": progress.model_interpretation_score,
            "history": progress.model_interpretation_history
        },
        "ethical_reasoning": {
            "level": progress.ethical_reasoning_level,
            "score": progress.ethical_reasoning_score,
            "history": progress.ethical_reasoning_history
        }
    }
    
    return ProgressResponse(
        user_id=progress.user_id,
        overall_thinking_score=progress.overall_thinking_score,
        thinking_level=progress.thinking_level,
        dimension_progress=dimension_progress,
        total_assessments=progress.total_assessments,
        improvement_rate=progress.improvement_rate,
        recommended_focus_areas=progress.recommended_focus_areas
    )

@router.post("/generate-questions")
async def generate_thinking_questions(
    current_level: Dict[str, Any],
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """生成个性化的思维训练问题"""
    
    try:
        ai_service = get_ai_service()
        questions = await ai_service.generate_thinking_questions(current_level)
        
        return {
            "questions": questions,
            "message": "成功生成思维训练问题"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"生成问题失败: {str(e)}")

@router.get("/dimensions")
async def get_assessment_dimensions():
    """获取思维评估维度信息"""
    
    return {
        "dimensions": [
            {
                "name": "问题抽象",
                "key": "problem_abstraction",
                "description": "将复杂问题分解为可处理子问题的能力",
                "weight": 25
            },
            {
                "name": "算法选择",
                "key": "algorithm_selection", 
                "description": "选择合适算法解决问题的能力",
                "weight": 25
            },
            {
                "name": "模型解释",
                "key": "model_interpretation",
                "description": "理解和解释代码模型的能力",
                "weight": 25
            },
            {
                "name": "伦理思辨",
                "key": "ethical_reasoning",
                "description": "考虑代码伦理和社会影响的能力",
                "weight": 25
            }
        ]
    }

async def update_user_thinking_progress(
    user_id: int, 
    assessment_result: ThinkingAssessmentResult, 
    db: Session
):
    """更新用户思维进度和用户档案"""
    
    try:
        # 导入UserProfile模型
        from models.user import UserProfile
        
        # 更新UserThinkingProgress
        progress = db.query(UserThinkingProgress).filter(
            UserThinkingProgress.user_id == user_id
        ).first()
        
        if not progress:
            progress = UserThinkingProgress(user_id=user_id)
            db.add(progress)
        
        # 更新总体统计
        progress.total_assessments += 1
        progress.overall_thinking_score = assessment_result.overall_score
        
        # 更新UserProfile统计
        from datetime import datetime, timedelta
        
        profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
        if not profile:
            profile = UserProfile(user_id=user_id)
            db.add(profile)
            db.flush()  # 确保profile有id
        
        # 更新已完成题目数
        profile.total_problems_solved = (profile.total_problems_solved or 0) + 1
        
        # 更新提交总数
        profile.total_submissions = (profile.total_submissions or 0) + 1
        
        # 更新平均分（使用所有评估的平均值）
        all_assessments = db.query(ThinkingAssessment).filter(
            ThinkingAssessment.user_id == user_id
        ).all()
        
        if all_assessments:
            total_score = sum(a.overall_score for a in all_assessments)
            profile.average_score = round(total_score / len(all_assessments), 1)
        else:
            profile.average_score = round(assessment_result.overall_score, 1)
        
        # 更新学习天数（连续学习天数）
        today = datetime.now().date()
        last_activity = profile.updated_at.date() if profile.updated_at else None
        
        if last_activity is None:
            # 第一次学习
            profile.streak_days = 1
        elif last_activity == today:
            # 今天已经学习过，不增加天数
            pass
        elif last_activity == today - timedelta(days=1):
            # 昨天学习过，连续天数+1
            profile.streak_days = (profile.streak_days or 0) + 1
        else:
            # 中断了，重新开始
            profile.streak_days = 1
        
        # 更新各维度进度
        for dimension in assessment_result.dimensions:
            if dimension.dimension == "problem_abstraction":
                progress.problem_abstraction_score = dimension.score
                progress.problem_abstraction_history.append({
                    "score": dimension.score,
                    "timestamp": ""
                })
                if dimension.level == "advanced" and progress.problem_abstraction_level < 3:
                    progress.problem_abstraction_level += 1
            
            elif dimension.dimension == "algorithm_selection":
                progress.algorithm_selection_score = dimension.score
                progress.algorithm_selection_history.append({
                    "score": dimension.score,
                    "timestamp": ""
                })
                if dimension.level == "advanced" and progress.algorithm_selection_level < 3:
                    progress.algorithm_selection_level += 1
            
            elif dimension.dimension == "model_interpretation":
                progress.model_interpretation_score = dimension.score
                progress.model_interpretation_history.append({
                    "score": dimension.score,
                    "timestamp": ""
                })
                if dimension.level == "advanced" and progress.model_interpretation_level < 3:
                    progress.model_interpretation_level += 1
            
            elif dimension.dimension == "ethical_reasoning":
                progress.ethical_reasoning_score = dimension.score
                progress.ethical_reasoning_history.append({
                    "score": dimension.score,
                    "timestamp": ""
                })
                if dimension.level == "advanced" and progress.ethical_reasoning_level < 3:
                    progress.ethical_reasoning_level += 1
        
        # 更新等级
        avg_score = sum(d.score for d in assessment_result.dimensions) / len(assessment_result.dimensions)
        if avg_score >= 80:
            progress.thinking_level = "expert"
        elif avg_score >= 65:
            progress.thinking_level = "advanced"
        elif avg_score >= 50:
            progress.thinking_level = "intermediate"
        else:
            progress.thinking_level = "beginner"
        
        # 更新推荐关注领域
        weak_areas = [d.dimension for d in assessment_result.dimensions if d.score < 60]
        progress.recommended_focus_areas = weak_areas[:3]
        
        db.commit()
        print(f"[成功] 用户 {user_id} 进度更新成功: 已完成{profile.total_problems_solved}题, 平均分{profile.average_score}, 连续{profile.streak_days}天")
        
    except Exception as e:
        db.rollback()
        print(f"[错误] 更新用户进度失败: {str(e)}")
        import traceback
        traceback.print_exc()
        raise  # 重新抛出异常，让调用者知道更新失败

async def update_problem_statistics(problem_id: int, db: Session):
    """更新题目统计信息"""
    from models.problem import Problem
    from sqlalchemy import func
    
    try:
        problem = db.query(Problem).filter(Problem.id == problem_id).first()
        if not problem:
            print(f"[警告] 题目 {problem_id} 不存在")
            return
        
        # 统计去重的完成人数
        unique_users = db.query(func.count(func.distinct(ThinkingAssessment.user_id))).filter(
            ThinkingAssessment.problem_id == problem_id
        ).scalar() or 0
        
        # 统计总提交次数
        total_attempts = db.query(func.count(ThinkingAssessment.id)).filter(
            ThinkingAssessment.problem_id == problem_id
        ).scalar() or 0
        
        # 计算平均分
        avg_score_result = db.query(func.avg(ThinkingAssessment.overall_score)).filter(
            ThinkingAssessment.problem_id == problem_id
        ).scalar()
        avg_score = round(float(avg_score_result), 2) if avg_score_result else 0.0
        
        # 计算成功率（60分以上算成功）
        success_count = db.query(func.count(ThinkingAssessment.id)).filter(
            ThinkingAssessment.problem_id == problem_id,
            ThinkingAssessment.overall_score >= 60
        ).scalar() or 0
        success_rate = round((success_count / total_attempts * 100), 2) if total_attempts > 0 else 0.0
        
        # 更新题目统计
        problem.times_solved = unique_users
        problem.times_attempted = total_attempts
        problem.average_score = avg_score
        problem.success_rate = success_rate
        
        db.commit()
        print(f"[成功] 题目 {problem_id} 统计更新: {unique_users}人完成, {total_attempts}次提交, 平均分{avg_score}, 成功率{success_rate}%")
        
    except Exception as e:
        db.rollback()
        print(f"[错误] 更新题目统计失败: {str(e)}")
        import traceback
        traceback.print_exc()
        raise