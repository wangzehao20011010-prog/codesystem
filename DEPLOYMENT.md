# Python编程思维测试系统 - 部署指南

## 项目概述

本项目是基于江西农业大学教育教学改革研究课题"告别'工具人'：数智化赋能的本科生AI通识课'思维成长可追踪'教学改革"开发的Python编程思维测试系统。系统通过AI技术实现对学生编程思维能力的智能评估和可视化展示。

## 系统特色

### 🧠 思维可视化
- 多维度评估矩阵（Rubric）追踪思维成长轨迹
- 实时展示思维能力雷达图和成长曲线
- 将隐性的思维过程显性化、可测量

### 🤖 AI智能评判
- 集成硅基流动API调用DeepSeek-V3.1模型
- 智能分析学生代码的逻辑思维和问题解决能力
- 提供个性化的思维训练建议和改进方案

### 📊 评价体系
- 构建"问题抽象-算法选择-模型解释-伦理思辨"四维评估体系
- 突破传统"唯代码正确率"的评价局限
- 实现从终结性评判到发展性指导的转变

### 🎯 PBL教学模式
- 基于项目式学习设计真实编程挑战
- 融合课程思政的精细化教学案例
- 培养学生解决复杂问题的综合素养

## 技术架构

### 前端技术栈
- **框架**: React 18 + TypeScript
- **样式**: Tailwind CSS + 自定义组件库
- **可视化**: ECharts.js + D3.js
- **状态管理**: Zustand
- **路由**: React Router v6
- **HTTP客户端**: Axios
- **动画**: Framer Motion

### 后端技术栈
- **框架**: FastAPI (Python)
- **数据库**: SQLite (开发) / PostgreSQL (生产)
- **AI集成**: 硅基流动API (DeepSeek-V3.1)
- **数据处理**: Pandas, NumPy
- **机器学习**: Scikit-learn
- **身份验证**: JWT
- **密码哈希**: BCrypt

## 快速开始

### 环境要求

- **Python**: 3.8+
- **Node.js**: 16+
- **pip**: Python包管理器
- **npm**: Node.js包管理器

### 一键启动

```bash
# 克隆项目后，执行启动脚本
./start.sh
```

脚本会自动：
1. 检查环境依赖
2. 安装后端Python包
3. 启动后端服务
4. 安装前端npm包
5. 启动前端服务

### 手动部署

#### 1. 后端部署

```bash
cd backend

# 安装依赖
pip install -r requirements.txt

# 启动开发服务器
python main.py

# 或使用uvicorn
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

#### 2. 前端部署

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm start

# 构建生产版本
npm run build
```

### 环境配置

创建`.env`文件配置系统参数：

```env
# 应用配置
APP_NAME="Python编程思维测试系统"
DEBUG=true
HOST=0.0.0.0
PORT=8000

# 数据库配置
DATABASE_URL="sqlite:///./thinking_test.db"

# JWT配置
SECRET_KEY="your-secret-key-change-in-production"
ALGORITHM="HS256"
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_MINUTES=1440

# 硅基流动API配置
SILICON_FLOW_API_KEY="your-api-key-here"
DEEPSEEK_MODEL="deepseek-ai/DeepSeek-V3.1-Terminus"
SILICON_FLOW_BASE_URL="https://api.siliconflow.cn/v1"
```

## 系统功能

### 用户角色

#### 👨‍🎓 学生用户
- **编程练习**: 完成各种难度的编程题目
- **思维评估**: 获得AI驱动的多维度思维评估
- **进度追踪**: 查看个人思维成长轨迹和能力雷达图
- **个性化推荐**: 基于评估结果的智能题目推荐

#### 👨‍🏫 教师用户
- **教学管理**: 创建和管理编程题目
- **学情分析**: 查看班级整体学习情况和思维发展
- **数据可视化**: 多维度分析学生学习数据
- **教学评估**: 评估教学效果和学生进步

#### 👨‍💼 管理员
- **系统管理**: 用户管理、权限控制
- **内容管理**: 题目库管理、评估标准配置
- **数据分析**: 系统使用情况统计和分析

### 核心功能模块

#### 1. 智能评估系统
- **多维度评估**: 问题抽象、算法选择、模型解释、伦理思辨
- **AI深度分析**: 基于DeepSeek-V3.1的智能代码分析
- **实时反馈**: 即时的评估结果和改进建议
- **成长追踪**: 历史评估记录和进步趋势分析

#### 2. 可视化仪表盘
- **能力雷达图**: 直观展示各维度能力水平
- **成长轨迹图**: 显示学习进度和能力提升
- **对比分析**: 个人与群体数据的对比
- **热力图**: 能力分布和薄弱环节识别

#### 3. 个性化学习
- **智能推荐**: 基于能力评估的题目推荐
- **自适应学习**: 根据学习进度调整难度
- **弱点训练**: 针对性强化薄弱环节
- **学习目标**: 个性化的学习路径规划

#### 4. 教学管理
- **题目库管理**: 创建、编辑、分类编程题目
- **评估标准**: 配置多维度评估权重和标准
- **学情分析**: 班级和个人的学习数据分析
- **教学报告**: 生成详细的教学效果报告

## 使用指南

### 首次使用

1. **访问系统**: 打开浏览器访问 `http://localhost:3000`
2. **选择演示账户**:
   - 学生账户: `student_demo` / `demo123`
   - 教师账户: `teacher_demo` / `demo123`
   - 管理员: `admin` / `admin123`

### 学生使用流程

1. **登录系统**: 使用学生账户登录
2. **完成评估**: 选择题目进行编程练习
3. **查看结果**: 查看AI生成的思维评估报告
4. **追踪进度**: 在仪表盘查看个人成长轨迹
5. **继续学习**: 根据推荐进行针对性练习

### 教师使用流程

1. **登录系统**: 使用教师账户登录
2. **创建题目**: 在题目管理中创建新的编程题目
3. **查看学情**: 分析班级整体学习情况
4. **生成报告**: 导出教学效果分析报告
5. **调整教学**: 基于数据分析调整教学策略

## 部署配置

### 生产环境部署

#### 1. 服务器配置

- **操作系统**: Ubuntu 20.04+ / CentOS 8+
- **内存**: 最少4GB RAM
- **存储**: 最少20GB可用空间
- **网络**: 稳定的外网连接

#### 2. 反向代理配置 (Nginx)

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
    
    location /api {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Host $host;
    }
}
```

#### 3. 进程管理 (PM2)

```bash
# 安装PM2
npm install -g pm2

# 启动后端服务
pm2 start backend/main.py --name thinking-backend --interpreter python3

# 启动前端服务
pm2 start frontend/node_modules/.bin/react-scripts --name thinking-frontend -- start

# 保存进程配置
pm2 save
pm2 startup
```

### Docker部署

#### 1. 创建Dockerfile

```dockerfile
# 后端Dockerfile
FROM python:3.9
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install -r requirements.txt
COPY backend/ .
CMD ["python", "main.py"]

# 前端Dockerfile
FROM node:16
WORKDIR /app
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ .
RUN npm run build
CMD ["npm", "start"]
```

#### 2. Docker Compose配置

```yaml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/thinking_test
    depends_on:
      - db

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend

  db:
    image: postgres:13
    environment:
      - POSTGRES_DB=thinking_test
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

## 监控和维护

### 系统监控

#### 1. 性能监控
- **响应时间**: API响应时间监控
- **错误率**: 系统错误率追踪
- **资源使用**: CPU、内存、磁盘使用率
- **并发用户**: 同时在线用户数量

#### 2. 业务监控
- **用户活跃度**: 日活跃用户数
- **学习进度**: 平均学习时长和进度
- **评估质量**: AI评估准确率监控
- **系统稳定性**: 服务可用性监控

### 数据备份

#### 1. 数据库备份
```bash
# SQLite备份
cp thinking_test.db thinking_test_backup_$(date +%Y%m%d).db

# PostgreSQL备份
pg_dump thinking_test > backup_$(date +%Y%m%d).sql
```

#### 2. 用户数据导出
```bash
# 导出用户学习数据
python scripts/export_user_data.py
```

### 系统更新

#### 1. 代码更新
```bash
# 拉取最新代码
git pull origin main

# 更新依赖
pip install -r requirements.txt
npm install

# 重启服务
pm2 restart all
```

#### 2. 数据库迁移
```bash
# 执行数据库迁移
alembic upgrade head
```

## 故障排查

### 常见问题

#### 1. 后端服务无法启动
- **检查端口占用**: `lsof -i :8000`
- **查看错误日志**: `pm2 logs thinking-backend`
- **验证Python环境**: `python --version`

#### 2. 前端服务无法启动
- **检查端口占用**: `lsof -i :3000`
- **查看错误日志**: `pm2 logs thinking-frontend`
- **清理npm缓存**: `npm cache clean --force`

#### 3. AI服务连接失败
- **检查API密钥**: 验证硅基流动API密钥有效性
- **网络连接**: 测试外网连接状态
- **服务状态**: 检查硅基流动服务状态

#### 4. 数据库连接失败
- **检查数据库服务**: `systemctl status postgresql`
- **验证连接配置**: 检查DATABASE_URL配置
- **查看数据库日志**: `tail -f /var/log/postgresql/postgresql.log`

### 日志查看

#### 1. 应用日志
```bash
# 查看后端日志
tail -f backend/logs/app.log

# 查看前端日志
pm2 logs thinking-frontend

# 查看系统日志
journalctl -f
```

#### 2. 错误追踪
```bash
# 使用Sentry等错误追踪工具
# 配置错误报告和告警
```

## 技术支持

### 联系方式
- **项目维护**: 开发团队
- **技术支持**: support@thinking-test.com
- **文档更新**: docs@thinking-test.com

### 社区支持
- **GitHub Issues**: 问题报告和功能建议
- **技术文档**: 详细的使用和开发文档
- **用户社区**: 用户交流和经验分享

### 更新计划
- **功能更新**: 定期发布新功能和改进
- **安全更新**: 及时修复安全漏洞
- **性能优化**: 持续的性能改进

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 致谢

感谢江西农业大学教育教学改革研究课题的支持，以及所有参与项目开发和测试的师生。

---

**注意**: 本部署指南假设您已经获得了硅基流动API的使用权限。如需使用AI评估功能，请确保API密钥有效且有足够的调用额度。