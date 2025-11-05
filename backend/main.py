from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from contextlib import asynccontextmanager
import uvicorn
import os
from dotenv import load_dotenv

# 加载环境变量
load_dotenv()

# 导入路由
from api.auth import router as auth_router
from api.assessment import router as assessment_router
from api.problems import router as problems_router
from api.teaching import router as teaching_router
from api.code_execution import router as code_execution_router

# 导入中间件

# 导入数据库
from database.connection import engine, Base, SessionLocal
from database.init_db import init_db

# 导入配置
from config import get_settings

# 生命周期管理
@asynccontextmanager
async def lifespan(app: FastAPI):
    # 启动时初始化数据库
    print("正在初始化数据库...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        await init_db(db)
        print("数据库初始化完成")
    finally:
        db.close()
    
    yield
    
    # 关闭时的清理工作
    print("应用正在关闭...")

# 创建FastAPI应用
app = FastAPI(
    title="Python编程思维测试系统",
    description="基于教改课题的Python编程思维能力评估系统",
    version="1.0.0",
    lifespan=lifespan
)

# 配置CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "null"],  # null 允许 file:// 协议
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 添加自定义中间件
# (暂无自定义中间件)

# 注册路由
app.include_router(auth_router, prefix="/api/auth", tags=["认证"])
app.include_router(assessment_router, prefix="/api/assessment", tags=["评估"])
app.include_router(problems_router, prefix="/api/problems", tags=["题目管理"])
app.include_router(teaching_router, prefix="/api/teaching", tags=["教学管理"])
app.include_router(code_execution_router, prefix="/api/execute", tags=["代码执行"])

# 数据分析路由
from api.analytics import router as analytics_router
app.include_router(analytics_router, prefix="/api/analytics", tags=["数据分析"])

# 根路由
@app.get("/")
async def root():
    return {
        "message": "Python编程思维测试系统 API",
        "version": "1.0.0",
        "description": "基于教改课题的Python编程思维能力评估系统",
        "docs": "/docs"
    }

# 健康检查
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": "2024-01-01T00:00:00Z",
        "version": "1.0.0"
    }

if __name__ == "__main__":
    settings = get_settings()
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        log_level="info"
    )