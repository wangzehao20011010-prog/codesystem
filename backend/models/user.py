from sqlalchemy import Column, Integer, String, DateTime, Boolean, Text, JSON, Float
from sqlalchemy.sql import func
from database.connection import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(20), default="student", nullable=False)  # student, teacher, admin
    
    # 个人信息
    full_name = Column(String(100))
    avatar = Column(String(255))
    bio = Column(Text)
    
    # 学习相关
    learning_preferences = Column(JSON, default=dict)
    current_level = Column(String(20), default="beginner")
    
    # 状态
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    
    # 时间戳
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_login = Column(DateTime(timezone=True))
    
    def __repr__(self):
        return f"<User(id={self.id}, username='{self.username}', role='{self.role}')>"

class UserProfile(Base):
    __tablename__ = "user_profiles"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, unique=True)
    
    # 学习统计
    total_problems_solved = Column(Integer, default=0)
    total_submissions = Column(Integer, default=0)
    average_score = Column(Float, default=0.0)
    streak_days = Column(Integer, default=0)
    
    # 思维能力评估
    thinking_assessment = Column(JSON, default=dict)
    dimension_scores = Column(JSON, default=dict)
    
    # 成就和徽章
    achievements = Column(JSON, default=list)
    badges = Column(JSON, default=list)
    
    # 学习偏好
    preferred_difficulty = Column(String(20), default="medium")
    preferred_topics = Column(JSON, default=list)
    
    # 社交功能
    friends = Column(JSON, default=list)
    following = Column(JSON, default=list)
    
    # 设置
    notification_settings = Column(JSON, default=dict)
    privacy_settings = Column(JSON, default=dict)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<UserProfile(user_id={self.user_id})>"