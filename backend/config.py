import os
from typing import Optional

class Settings:
    # 应用配置
    APP_NAME: str
    DEBUG: bool
    HOST: str
    PORT: int

    # 数据库配置
    DATABASE_URL: str

    # JWT配置
    SECRET_KEY: str
    ALGORITHM: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int
    REFRESH_TOKEN_EXPIRE_MINUTES: int

    # 硅基流动API配置
    SILICON_FLOW_API_KEY: str
    DEEPSEEK_MODEL: str
    SILICON_FLOW_BASE_URL: str

    # 代码执行配置
    CODE_EXECUTION_TIMEOUT: int
    MAX_CODE_LENGTH: int

    # 文件上传配置
    UPLOAD_DIR: str
    MAX_FILE_SIZE: int
    ALLOWED_EXTENSIONS: list

    # 缓存配置
    REDIS_URL: Optional[str]
    CACHE_TTL: int

    # 邮件配置（可选）
    SMTP_SERVER: Optional[str]
    SMTP_PORT: int
    SMTP_USERNAME: Optional[str]
    SMTP_PASSWORD: Optional[str]

    # 日志配置
    LOG_LEVEL: str
    LOG_FILE: str

    def __init__(self):
        # 读取环境变量，提供默认值
        self.APP_NAME = os.getenv("APP_NAME", "Python编程思维测试系统")
        self.DEBUG = os.getenv("DEBUG", "true").lower() == "true"
        self.HOST = os.getenv("HOST", "0.0.0.0")
        self.PORT = int(os.getenv("PORT", "8000"))

        self.DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./thinking_test.db")

        self.SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-here-change-in-production")
        self.ALGORITHM = os.getenv("ALGORITHM", "HS256")
        self.ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))
        self.REFRESH_TOKEN_EXPIRE_MINUTES = int(os.getenv("REFRESH_TOKEN_EXPIRE_MINUTES", "1440"))

        self.SILICON_FLOW_API_KEY = os.getenv("SILICON_FLOW_API_KEY", "sk-uvtniqwufaofhiunwbfinoqpgavmnuzruhgvntwdwiqhkzri")
        self.DEEPSEEK_MODEL = os.getenv("DEEPSEEK_MODEL", "deepseek-ai/DeepSeek-V3.1-Terminus")
        self.SILICON_FLOW_BASE_URL = os.getenv("SILICON_FLOW_BASE_URL", "https://api.siliconflow.cn/v1")

        self.CODE_EXECUTION_TIMEOUT = int(os.getenv("CODE_EXECUTION_TIMEOUT", "30"))
        self.MAX_CODE_LENGTH = int(os.getenv("MAX_CODE_LENGTH", "10000"))

        self.UPLOAD_DIR = os.getenv("UPLOAD_DIR", "./uploads")
        self.MAX_FILE_SIZE = int(os.getenv("MAX_FILE_SIZE", str(10 * 1024 * 1024)))
        self.ALLOWED_EXTENSIONS = [".py", ".txt", ".json", ".csv"]

        self.REDIS_URL = os.getenv("REDIS_URL")
        self.CACHE_TTL = int(os.getenv("CACHE_TTL", "3600"))

        self.SMTP_SERVER = os.getenv("SMTP_SERVER")
        self.SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
        self.SMTP_USERNAME = os.getenv("SMTP_USERNAME")
        self.SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")

        self.LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
        self.LOG_FILE = os.getenv("LOG_FILE", "./logs/app.log")

# 全局设置实例
_settings = None

def get_settings() -> Settings:
    global _settings
    if _settings is None:
        _settings = Settings()
    return _settings

# 创建 uploads 目录
settings = get_settings()
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs("./logs", exist_ok=True)