#!/bin/bash

# Python编程思维测试系统停止脚本

echo "🛑 停止 Python编程思维测试系统"
echo "================================"

# 查找并停止后端进程
echo "🔍 查找后端进程..."
BACKEND_PIDS=$(pgrep -f "python.*main.py")
if [ -n "$BACKEND_PIDS" ]; then
    echo "📋 找到后端进程: $BACKEND_PIDS"
    kill $BACKEND_PIDS
    echo "✅ 后端进程已停止"
else
    echo "ℹ️  未找到后端进程"
fi

# 查找并停止前端进程
echo ""
echo "🔍 查找前端进程..."
FRONTEND_PIDS=$(pgrep -f "npm start")
if [ -n "$FRONTEND_PIDS" ]; then
    echo "📋 找到前端进程: $FRONTEND_PIDS"
    kill $FRONTEND_PIDS
    echo "✅ 前端进程已停止"
else
    echo "ℹ️  未找到前端进程"
fi

# 查找并停止Node.js进程
echo ""
echo "🔍 查找Node.js进程..."
NODE_PIDS=$(pgrep -f "node.*react-scripts")
if [ -n "$NODE_PIDS" ]; then
    echo "📋 找到Node.js进程: $NODE_PIDS"
    kill $NODE_PIDS
    echo "✅ Node.js进程已停止"
else
    echo "ℹ️  未找到Node.js进程"
fi

echo ""
echo "🎉 系统已完全停止"
echo "================================"