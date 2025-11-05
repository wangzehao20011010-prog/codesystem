@echo off
chcp 65001 >nul
echo ========================================
echo  Python编程思维评测系统 - 前端启动脚本
echo ========================================
echo.

cd /d "%~dp0frontend"

echo [1/3] 检查依赖包...
if not exist "node_modules" (
    echo 正在安装依赖包（这可能需要几分钟）...
    echo 使用国内镜像加速...
    call npm config set registry https://registry.npmmirror.com
    call npm install
    echo.
) else (
    echo 依赖包已安装 ✓
    echo.
)

echo [2/3] 启动前端服务...
echo 前端地址: http://localhost:3000
echo.
echo 演示账户:
echo   学生: student_demo / demo123
echo   教师: teacher_demo / demo123
echo   管理员: admin / admin123
echo.
echo 提示: 按 Ctrl+C 可以停止服务
echo ========================================
echo.

echo [3/3] 正在启动...
call npm start

pause

