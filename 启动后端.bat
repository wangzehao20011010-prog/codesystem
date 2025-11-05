@echo off
chcp 65001 >nul
echo ========================================
echo  Python编程思维评测系统 - 后端启动脚本
echo ========================================
echo.

cd /d "%~dp0backend"

echo [1/3] 检查依赖包...
D:\Users\86147\AppData\Local\Programs\Python\Python39\python.exe -m pip show fastapi >nul 2>&1
if %errorlevel% neq 0 (
    echo 正在安装依赖包...
    D:\Users\86147\AppData\Local\Programs\Python\Python39\python.exe -m pip install -r requirements.txt -i https://pypi.tuna.tsinghua.edu.cn/simple
    echo.
) else (
    echo 依赖包已安装 ✓
    echo.
)

echo [2/3] 启动后端服务...
echo 后端API地址: http://localhost:8000
echo API文档地址: http://localhost:8000/docs
echo.
echo 提示: 按 Ctrl+C 可以停止服务
echo ========================================
echo.

echo [3/3] 正在启动...
D:\Users\86147\AppData\Local\Programs\Python\Python39\python.exe main.py

pause

