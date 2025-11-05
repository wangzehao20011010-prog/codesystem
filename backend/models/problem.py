from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, JSON, Enum, Float
from sqlalchemy.sql import func
from database.connection import Base
import enum

class DifficultyLevel(str, enum.Enum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"

class ThinkingFocus(str, enum.Enum):
    PROBLEM_ABSTRACTION = "problem_abstraction"
    ALGORITHM_SELECTION = "algorithm_selection"
    MODEL_INTERPRETATION = "model_interpretation"
    ETHICAL_REASONING = "ethical_reasoning"
    COMPREHENSIVE = "comprehensive"

class ProblemType(str, enum.Enum):
    CODING = "coding"
    DEBUGGING = "debugging"
    OPTIMIZATION = "optimization"
    DESIGN = "design"
    ANALYSIS = "analysis"

class Problem(Base):
    __tablename__ = "problems"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    
    # 题目类型和难度
    problem_type = Column(Enum(ProblemType), default=ProblemType.CODING)
    difficulty = Column(Enum(DifficultyLevel), default=DifficultyLevel.MEDIUM)
    thinking_focus = Column(Enum(ThinkingFocus), default=ThinkingFocus.COMPREHENSIVE)
    
    # 题目内容
    problem_statement = Column(Text, nullable=False)
    input_format = Column(Text)
    output_format = Column(Text)
    constraints = Column(Text)
    sample_input = Column(Text)
    sample_output = Column(Text)
    explanation = Column(Text)
    
    # 测试用例
    test_cases = Column(JSON, default=list)  # [{"input": "", "output": "", "explanation": ""}]
    
    # 思维评估要点
    assessment_criteria = Column(JSON, default=dict)  # 评估标准和权重
    expected_approaches = Column(JSON, default=list)  # 预期解题思路
    
    # 代码模板
    starter_code = Column(Text)
    solution_code = Column(Text)
    
    # 标签和分类
    tags = Column(JSON, default=list)
    category = Column(String(100))
    subcategory = Column(String(100))
    
    # 统计信息
    times_solved = Column(Integer, default=0)
    times_attempted = Column(Integer, default=0)
    average_score = Column(Float, default=0.0)
    success_rate = Column(Float, default=0.0)
    
    # 教学相关
    hints = Column(JSON, default=list)
    learning_objectives = Column(JSON, default=list)
    prerequisites = Column(JSON, default=list)
    related_topics = Column(JSON, default=list)
    
    # 状态和元数据
    is_active = Column(Boolean, default=True)
    is_featured = Column(Boolean, default=False)
    author_id = Column(Integer, nullable=False)
    
    # 时间戳
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<Problem(id={self.id}, title='{self.title}', difficulty='{self.difficulty}')>"

class ProblemSet(Base):
    __tablename__ = "problem_sets"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    description = Column(Text)
    
    # 题目集合
    problem_ids = Column(JSON, default=list)  # [problem_id1, problem_id2, ...]
    
    # 集合类型
    set_type = Column(String(50))  # exam, practice, contest, course
    difficulty_progression = Column(String(20), default="mixed")  # easy_to_hard, mixed, adaptive
    
    # 学习目标
    learning_goals = Column(JSON, default=list)
    estimated_duration = Column(Integer)  # 分钟
    
    # 状态
    is_active = Column(Boolean, default=True)
    is_public = Column(Boolean, default=True)
    author_id = Column(Integer, nullable=False)
    
    # 统计
    times_completed = Column(Integer, default=0)
    average_score = Column(Float, default=0.0)
    
    # 时间戳
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<ProblemSet(id={self.id}, name='{self.name}')>"

class ProblemTag(Base):
    __tablename__ = "problem_tags"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(Text)
    category = Column(String(50))  # topic, skill, concept
    
    # 统计
    problem_count = Column(Integer, default=0)
    
    # 时间戳
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    def __repr__(self):
        return f"<ProblemTag(id={self.id}, name='{self.name}')>"