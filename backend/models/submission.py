from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, JSON, Float, Enum
from sqlalchemy.sql import func
from database.connection import Base
import enum

class SubmissionStatus(str, enum.Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    TIMEOUT = "timeout"

class Verdict(str, enum.Enum):
    ACCEPTED = "accepted"
    WRONG_ANSWER = "wrong_answer"
    TIME_LIMIT_EXCEEDED = "time_limit_exceeded"
    MEMORY_LIMIT_EXCEEDED = "memory_limit_exceeded"
    RUNTIME_ERROR = "runtime_error"
    COMPILATION_ERROR = "compilation_error"
    PENDING = "pending"

class Submission(Base):
    __tablename__ = "submissions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, index=True)
    problem_id = Column(Integer, nullable=False, index=True)
    
    # 提交内容
    code = Column(Text, nullable=False)
    language = Column(String(20), default="python", nullable=False)
    
    # 执行状态
    status = Column(Enum(SubmissionStatus), default=SubmissionStatus.PENDING)
    verdict = Column(Enum(Verdict), default=Verdict.PENDING)
    
    # 执行结果
    execution_time = Column(Float)  # 毫秒
    memory_used = Column(Integer)  # KB
    stdout = Column(Text)
    stderr = Column(Text)
    compile_output = Column(Text)
    
    # 测试结果
    test_results = Column(JSON, default=list)  # [{"test_case_id": 1, "verdict": "accepted", "execution_time": 100, ...}]
    passed_tests = Column(Integer, default=0)
    total_tests = Column(Integer, default=0)
    score = Column(Float, default=0.0)  # 基于通过测试用例的得分
    
    # 代码质量评估
    code_quality = Column(JSON, default=dict)  # {"readability": 85, "efficiency": 90, ...}
    
    # 思维评估
    thinking_assessment_id = Column(Integer)  # 关联到思维评估表
    
    # 元数据
    ip_address = Column(String(45))
    user_agent = Column(String(500))
    
    # 时间戳
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    evaluated_at = Column(DateTime(timezone=True))  # 评估完成时间
    
    def __repr__(self):
        return f"<Submission(id={self.id}, user_id={self.user_id}, problem_id={self.problem_id}, verdict='{self.verdict}')>"

class CodeExecution(Base):
    __tablename__ = "code_executions"
    
    id = Column(Integer, primary_key=True, index=True)
    submission_id = Column(Integer, nullable=False, index=True)
    test_case_id = Column(Integer, nullable=False)
    
    # 执行结果
    status = Column(Enum(SubmissionStatus), default=SubmissionStatus.PENDING)
    verdict = Column(Enum(Verdict), default=Verdict.PENDING)
    
    execution_time = Column(Float)  # 毫秒
    memory_used = Column(Integer)  # KB
    stdout = Column(Text)
    stderr = Column(Text)
    
    # 资源使用
    cpu_time = Column(Float)
    wall_time = Column(Float)
    max_memory = Column(Integer)
    
    # 错误信息
    error_message = Column(Text)
    stack_trace = Column(Text)
    
    # 时间戳
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True))
    
    def __repr__(self):
        return f"<CodeExecution(id={self.id}, submission_id={self.submission_id}, verdict='{self.verdict}')>"

class SubmissionStatistics(Base):
    __tablename__ = "submission_statistics"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, index=True)
    problem_id = Column(Integer, nullable=False, index=True)
    
    # 提交统计
    total_submissions = Column(Integer, default=0)
    accepted_submissions = Column(Integer, default=0)
    best_score = Column(Float, default=0.0)
    best_time = Column(Float)  # 最佳执行时间
    
    # 首次通过信息
    first_accepted_at = Column(DateTime(timezone=True))
    first_accepted_code = Column(Text)
    
    # 最近提交
    last_submission_at = Column(DateTime(timezone=True))
    last_verdict = Column(Enum(Verdict))
    
    # 思维评估统计
    average_thinking_score = Column(Float, default=0.0)
    dimension_scores = Column(JSON, default=dict)
    
    # 时间戳
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<SubmissionStatistics(user_id={self.user_id}, problem_id={self.problem_id}, best_score={self.best_score})>"