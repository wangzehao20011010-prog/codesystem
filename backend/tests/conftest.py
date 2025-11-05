import sys, os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from database.connection import Base, get_db
from api.assessment import router as assessment_router
from api.auth import router as auth_router, get_current_user
from models.user import User

TEST_DATABASE_URL = "sqlite:///./test.db"

test_engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

# 创建所有表
Base.metadata.create_all(bind=test_engine)

def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

@pytest.fixture
def app():
    # 每个测试前重置数据库，避免数据污染导致唯一约束冲突
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)

    app = FastAPI()
    # 挂载路由到测试应用
    app.include_router(auth_router, prefix="/api/auth")
    app.include_router(assessment_router, prefix="/api/assessment")

    # 覆盖数据库依赖
    app.dependency_overrides[get_db] = override_get_db

    # 覆盖认证依赖，提供一个测试用户
    async def fake_current_user():
        return User(id=1, username="testuser", email="test@example.com", role="student", hashed_password="x", is_active=True)

    app.dependency_overrides[get_current_user] = fake_current_user
    return app

@pytest.fixture
def client(app):
    return TestClient(app)