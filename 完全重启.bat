@echo off
chcp 65001 >nul
echo ========================================
echo  完全重启前后端
echo ========================================
echo.

echo [1/5] 停止所有进程...
taskkill /F /IM python.exe >nul 2>&1
taskkill /F /IM node.exe >nul 2>&1
echo ✓ 进程已停止

echo.
echo [2/5] 清除后端缓存...
rmdir /s /q backend\__pycache__ >nul 2>&1
rmdir /s /q backend\api\__pycache__ >nul 2>&1
rmdir /s /q backend\services\__pycache__ >nul 2>&1
rmdir /s /q backend\database\__pycache__ >nul 2>&1
rmdir /s /q backend\models\__pycache__ >nul 2>&1
echo ✓ 缓存已清除

echo.
echo [3/5] 等待系统稳定...
timeout /t 2 /nobreak >nul
echo ✓ 系统已准备就绪

echo.
echo [4/5] 启动后端...
start "Python编程思维测试系统-后端" cmd /k "cd /d %~dp0backend && echo 正在启动后端服务... && D:\Users\86147\AppData\Local\Programs\Python\Python39\python.exe main.py"
echo ✓ 后端启动命令已执行

echo.
echo [5/5] 启动前端...
echo    等待5秒让后端完全启动...
timeout /t 5 /nobreak >nul
start "Python编程思维测试系统-前端" cmd /k "cd /d %~dp0frontend && echo 正在启动前端服务... && npm start"
echo ✓ 前端启动命令已执行

echo.
echo ========================================
echo  启动完成！
echo ========================================
echo.
echo 📍 服务地址:
echo    后端API文档: http://localhost:8000/docs
echo    前端界面:    http://localhost:3000
echo.
echo 💡 提示:
echo    - 后端窗口会显示启动日志
echo    - 前端窗口会自动打开浏览器
echo    - 等待10-15秒后访问前端页面
echo    - 不要关闭这两个窗口
echo.
echo 📖 测试账号:
echo    学生: student_demo / demo123
echo    教师: teacher_demo / demo123
echo    管理员: admin / admin123
echo.
echo ========================================
pause



