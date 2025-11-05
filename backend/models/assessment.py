from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, JSON, Float, ForeignKey
from sqlalchemy.sql import func
from database.connection import Base

class ThinkingAssessment(Base):
    __tablename__ = "thinking_assessments"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, index=True)
    problem_id = Column(Integer, nullable=False, index=True)
    submission_id = Column(Integer, nullable=False, index=True)
    
    # 总体评估
    overall_score = Column(Float, nullable=False)
    overall_feedback = Column(Text)
    
    # 思维维度评估
    problem_abstraction_score = Column(Float, default=0.0)
    problem_abstraction_feedback = Column(Text)
    problem_abstraction_suggestions = Column(JSON, default=list)
    
    algorithm_selection_score = Column(Float, default=0.0)
    algorithm_selection_feedback = Column(Text)
    algorithm_selection_suggestions = Column(JSON, default=list)
    
    model_interpretation_score = Column(Float, default=0.0)
    model_interpretation_feedback = Column(Text)
    model_interpretation_suggestions = Column(JSON, default=list)
    
    ethical_reasoning_score = Column(Float, default=0.0)
    ethical_reasoning_feedback = Column(Text)
    ethical_reasoning_suggestions = Column(JSON, default=list)
    
    # AI分析结果
    ai_analysis = Column(JSON, default=dict)  # 完整的AI分析结果
    thinking_process = Column(Text)  # 思维过程描述
    strengths = Column(JSON, default=list)  # 优势分析
    weaknesses = Column(JSON, default=list)  # 弱点分析
    recommendations = Column(JSON, default=list)  # 改进建议
    
    # 代码质量评估
    code_readability = Column(Float, default=0.0)
    code_efficiency = Column(Float, default=0.0)
    code_maintainability = Column(Float, default=0.0)
    code_innovation = Column(Float, default=0.0)
    
    # 评估元数据
    assessment_version = Column(String(20), default="v1.0")
    ai_model_used = Column(String(100))
    processing_time = Column(Float)  # 评估处理时间（秒）
    
    # 时间戳
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    def __repr__(self):
        return f"<ThinkingAssessment(id={self.id}, user_id={self.user_id}, problem_id={self.problem_id}, overall_score={self.overall_score})>"

class AssessmentDimension(Base):
    __tablename__ = "assessment_dimensions"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(Text)
    category = Column(String(50))  # cognitive, practical, creative, ethical
    
    # 评估标准
    level_descriptions = Column(JSON, default=dict)  # 各级别的描述
    scoring_criteria = Column(JSON, default=dict)  # 评分标准
    rubric = Column(JSON, default=dict)  # 详细评分表
    
    # 权重和配置
    weight = Column(Float, default=1.0)  # 在总体评分中的权重
    is_active = Column(Boolean, default=True)
    
    # 时间戳
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<AssessmentDimension(id={self.id}, name='{self.name}', category='{self.category}')>"

class ThinkingQuestion(Base):
    __tablename__ = "thinking_questions"
    
    id = Column(Integer, primary_key=True, index=True)
    question_text = Column(Text, nullable=False)
    question_type = Column(String(50))  # multiple_choice, open_ended, scenario
    
    # 题目分类
    difficulty = Column(String(20), default="medium")  # easy, medium, hard
    thinking_focus = Column(String(50))  # 主要考察的思维维度
    category = Column(String(100))  # 题目分类
    
    # 选项和答案
    options = Column(JSON, default=list)  # 选择题的选项
    correct_answer = Column(JSON)  # 正确答案
    explanation = Column(Text)  # 答案解释
    
    # 思维评估要点
    assessment_points = Column(JSON, default=list)  # 评估要点
    expected_thinking_process = Column(Text)  # 预期思维过程
    
    # 使用统计
    times_used = Column(Integer, default=0)
    average_score = Column(Float, default=0.0)
    
    # 状态和元数据
    is_active = Column(Boolean, default=True)
    author_id = Column(Integer, nullable=False)
    
    # 时间戳
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<ThinkingQuestion(id={self.id}, question_type='{self.question_type}', difficulty='{self.difficulty}')>"

class UserThinkingProgress(Base):
    __tablename__ = "user_thinking_progress"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, unique=True, index=True)
    
    # 总体进度
    overall_thinking_score = Column(Float, default=0.0)
    thinking_level = Column(String(20), default="beginner")  # beginner, intermediate, advanced, expert
    
    # 各维度进度
    problem_abstraction_level = Column(Integer, default=1)
    problem_abstraction_score = Column(Float, default=0.0)
    problem_abstraction_history = Column(JSON, default=list)
    
    algorithm_selection_level = Column(Integer, default=1)
    algorithm_selection_score = Column(Float, default=0.0)
    algorithm_selection_history = Column(JSON, default=list)
    
    model_interpretation_level = Column(Integer, default=1)
    model_interpretation_score = Column(Float, default=0.0)
    model_interpretation_history = Column(JSON, default=list)
    
    ethical_reasoning_level = Column(Integer, default=1)
    ethical_reasoning_score = Column(Float, default=0.0)
    ethical_reasoning_history = Column(JSON, default=list)
    
    # 学习统计
    total_assessments = Column(Integer, default=0)
    assessments_this_week = Column(Integer, default=0)
    assessments_this_month = Column(Integer, default=0)
    
    # 成长轨迹
    improvement_rate = Column(Float, default=0.0)  # 每周提升率
    learning_streak = Column(Integer, default=0)  # 连续学习天数
    last_assessment_date = Column(DateTime(timezone=True))
    
    # 个性化推荐
    recommended_focus_areas = Column(JSON, default=list)
    next_learning_goals = Column(JSON, default=list)
    
    # 时间戳
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<UserThinkingProgress(user_id={self.user_id}, thinking_level='{self.thinking_level}', overall_score={self.overall_thinking_score})>"