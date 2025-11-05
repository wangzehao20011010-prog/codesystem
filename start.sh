#!/bin/bash

# Python编程思维测试系统启动脚本

echo "🚀 启动 Python编程思维测试系统"
echo "================================"

# 检查Python环境
echo "📋 检查Python环境..."
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 未安装，请先安装Python3.8+"
    exit 1
fi

PYTHON_VERSION=$(python3 -c "import sys; print(f'{sys.version_info.major}.{sys.version_info.minor}')")
echo "✅ Python版本: $PYTHON_VERSION"

# 检查Node.js环境
echo "📋 检查Node.js环境..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装Node.js 16+"
    exit 1
fi

NODE_VERSION=$(node --version)
echo "✅ Node.js版本: $NODE_VERSION"

# 安装后端依赖
echo ""
echo "📦 安装后端依赖..."
cd backend
if [ -f "requirements.txt" ]; then
    pip install -r requirements.txt
    echo "✅ 后端依赖安装完成"
else
    echo "❌ 找不到requirements.txt文件"
    exit 1
fi

# 启动后端服务
echo ""
echo "🖥️  启动后端服务..."
python3 main.py &
BACKEND_PID=$!
echo "✅ 后端服务启动完成 (PID: $BACKEND_PID)"
cd ..

# 安装前端依赖
echo ""
echo "📦 安装前端依赖..."
cd frontend
if [ -f "package.json" ]; then
    npm install
    echo "✅ 前端依赖安装完成"
else
    echo "❌ 找不到package.json文件"
    kill $BACKEND_PID
    exit 1
fi

# 启动前端服务
echo ""
echo "🌐 启动前端服务..."
npm start &
FRONTEND_PID=$!
echo "✅ 前端服务启动完成 (PID: $FRONTEND_PID)"
cd ..

# 输出访问信息
echo ""
echo "🎉 系统启动成功！"
echo "================================"
echo "🌐 前端地址: http://localhost:3000"
echo "🔧 后端API: http://localhost:8000"
echo "📚 API文档: http://localhost:8000/docs"
echo ""
echo "🔑 演示账户:"
echo "   学生账户: student_demo / demo123"
echo "   教师账户: teacher_demo / demo123"
echo "   管理员: admin / admin123"
echo ""
echo "📋 进程信息:"
echo "   后端PID: $BACKEND_PID"
echo "   前端PID: $FRONTEND_PID"
echo ""
echo "🛑 停止服务: 按 Ctrl+C 或执行 ./stop.sh"

# 等待用户中断
trap "echo ''; echo '🛑 正在停止服务...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo '✅ 服务已停止'; exit" INT

while true; do
    sleep 1
done